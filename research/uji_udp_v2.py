"""JEDA-WIRE v2: Resilient 24-Byte Binary Telemetry Frame + Real Localhost UDP Impairment
& Power-Cycle Crash-Recovery Verification Harness.
Frame layout (24 bytes, big-endian '!HI B B I I 6s H'):
  - magic         (2B): 0x4A44 ('JD')
  - session_epoch (4B): uint32 persistent reboot/epoch counter (NVS/FRAM)
  - node_id       (1B): 0..255 corridor ID
  - flags         (1B): bit0=status(0=open,1=closed), bit1=lifeline, bit2=debt_active, bit3=repay_turn
  - version       (4B): uint32 monotonic observation version
  - obs_ts        (4B): uint32 observation timestamp (s)
  - auth_tag      (6B): truncated HMAC-SHA256(PSK, header[:16])
  - crc16         (2B): CRC-16/CCITT-FALSE over bytes 0..21
"""
from socket import socket, AF_INET, SOCK_DGRAM
from struct import Struct
from random import Random
import hashlib, hmac, json, os, sqlite3, sys, time
from jeda_sim_v2 import create_path, run_sim

FRAME = Struct('!HIBBII6sH')
ACK_FRAME = Struct('!HIBBIIH')  # 18 bytes
MAGIC = 0x4A44
PSK = b'JEDA-BPBD-CORRIDOR-DEMO-KEY-2027'

def crc16_ccitt(data: bytes) -> int:
    crc = 0xFFFF
    for b in data:
        crc ^= b << 8
        for _ in range(8):
            crc = ((crc << 1) ^ 0x1021) & 0xFFFF if (crc & 0x8000) else (crc << 1) & 0xFFFF
    return crc

def pack_frame(epoch, node_id, flags, version, obs_ts, psk=PSK, corrupt_crc=False):
    header = FRAME.pack(MAGIC, epoch, node_id, flags, version, obs_ts, b'\x00' * 6, 0)[:16]
    tag = hmac.new(psk, header, hashlib.sha256).digest()[:6]
    body = header + tag
    crc = crc16_ccitt(body)
    if corrupt_crc:
        crc ^= 0x00FF
    return body + Struct('!H').pack(crc)

def verify_and_unpack(raw: bytes, psk=PSK):
    if len(raw) != FRAME.size:
        return None, 'bad_len'
    magic, epoch, node_id, flags, version, obs_ts, tag, rx_crc = FRAME.unpack(raw)
    if magic != MAGIC:
        return None, 'bad_magic'
    if crc16_ccitt(raw[:22]) != rx_crc:
        return None, 'crc_error'
    exp_tag = hmac.new(psk, raw[:16], hashlib.sha256).digest()[:6]
    if not hmac.compare_digest(tag, exp_tag):
        return None, 'auth_quarantine'
    return (epoch, node_id, flags, version, obs_ts), 'ok'

def verify_udp_v2():
    out_dir = os.path.dirname(os.path.abspath(__file__))
    db_path = os.path.join(out_dir, 'nvs_state_test.sqlite')
    if os.path.exists(db_path):
        os.remove(db_path)

    # Persistent non-volatile store (emulating FRAM/NVS across power-cycle reboots)
    conn = sqlite3.connect(db_path)
    conn.execute('PRAGMA journal_mode=WAL')
    conn.execute('CREATE TABLE nvs (k TEXT PRIMARY KEY, v INTEGER)')
    conn.execute('INSERT INTO nvs VALUES ("epoch", 1), ("debt", 0)')
    conn.commit()

    def nvs_get(k):
        return conn.execute('SELECT v FROM nvs WHERE k=?', (k,)).fetchone()[0]
    def nvs_set(k, v):
        conn.execute('UPDATE nvs SET v=? WHERE k=?', (v, k))
        conn.commit()

    rng = Random(202701)
    stats = dict(
        frame_bytes=FRAME.size,
        ack_bytes=ACK_FRAME.size,
        datagrams_sent=0,
        valid_applied=0,
        duplicates_rejected=0,
        stale_conflict_rejected=0,
        crc_corrupted_rejected=0,
        auth_forged_quarantined=0,
        reboot_cycles_tested=0,
        debt_preserved_across_reboot=0,
        epoch_monotonic_upgrades=0,
        checkpoints_verified=0,
        discrepancies=0,
        avg_rtt_us=0.0,
        python=sys.version.split()[0],
    )

    rtts = []
    with socket(AF_INET, SOCK_DGRAM) as tx, socket(AF_INET, SOCK_DGRAM) as rx:
        tx.bind(('127.0.0.1', 0))
        rx.bind(('127.0.0.1', 0))
        tx.settimeout(2.0)
        rx.settimeout(2.0)

        for seed in range(100, 200):
            _, trace = run_sim(create_path(seed, 'Dasar'), 'JEDA-P', case='Dasar', collect=True)
            # Receiver state: (epoch, version) tuple per corridor for strictly monotonic ordering
            rx_ver = [(0, 0)] * 12
            rx_disp = [0] * 12
            epoch = nvs_get('epoch')

            for t, truth, expected, exp_ver, chosen, debt, link, _, _, _ in trace:
                # Persist debt flag in WAL/NVS
                nvs_set('debt', int(debt))

                # Inject realistic power-cycle reboot on 25 seeds while debt is active
                if seed < 125 and debt == 1 and t > 70 and stats['reboot_cycles_tested'] < (seed - 99):
                    conn.close()
                    conn = sqlite3.connect(db_path)
                    restored_debt = nvs_get('debt')
                    epoch = nvs_get('epoch') + 1
                    nvs_set('epoch', epoch)
                    stats['reboot_cycles_tested'] += 1
                    if restored_debt == 1:
                        stats['debt_preserved_across_reboot'] += 1
                    stats['epoch_monotonic_upgrades'] += 1

                if chosen is not None:
                    flags = (truth[chosen] & 1) | ((int(debt) & 1) << 2)
                    # Build 5 adversarial test datagrams per valid slot:
                    # 1) Valid frame
                    # 2) Exact duplicate
                    # 3) Stale conflicting frame (older version, flipped road status)
                    # 4) Bit-flipped CRC-corrupted frame (every 5th slot)
                    # 5) Forged HMAC unauthenticated frame (every 5th slot)
                    batch = [
                        ('valid', pack_frame(epoch, chosen, flags, t, t * 60)),
                        ('dup', pack_frame(epoch, chosen, flags, t, t * 60)),
                        ('stale', pack_frame(epoch, chosen, (1 - truth[chosen]) & 1, max(0, t - 1), max(0, t - 1) * 60)),
                    ]
                    if stats['valid_applied'] % 5 == 0:
                        batch.append(('crc', pack_frame(epoch, chosen, flags, t + 1, (t + 1) * 60, corrupt_crc=True)))
                        batch.append(('forged', pack_frame(epoch, chosen, (1 - truth[chosen]) & 1, t + 2, (t + 2) * 60, psk=b'WRONG-ATTACKER-KEY-999')))

                    for kind, pkt in batch:
                        t_s = time.perf_counter()
                        tx.sendto(pkt, rx.getsockname())
                        raw, sender = rx.recvfrom(128)
                        stats['datagrams_sent'] += 1
                        parsed, status = verify_and_unpack(raw)
                        if status == 'crc_error':
                            stats['crc_corrupted_rejected'] += 1
                            rx.sendto(ACK_FRAME.pack(MAGIC, epoch, chosen, 0xFE, rx_ver[chosen][1], t * 60, 0), sender)
                        elif status == 'auth_quarantine':
                            stats['auth_forged_quarantined'] += 1
                            rx.sendto(ACK_FRAME.pack(MAGIC, epoch, chosen, 0xFF, rx_ver[chosen][1], t * 60, 0), sender)
                        else:
                            ep, nid, flg, ver, ots = parsed
                            st_bit = flg & 1
                            if (ep, ver) > rx_ver[nid]:
                                rx_ver[nid] = (ep, ver)
                                rx_disp[nid] = st_bit
                                stats['valid_applied'] += 1
                            else:
                                if kind == 'dup':
                                    stats['duplicates_rejected'] += 1
                                else:
                                    stats['stale_conflict_rejected'] += 1
                            rx.sendto(ACK_FRAME.pack(MAGIC, rx_ver[nid][0], nid, rx_disp[nid], rx_ver[nid][1], ots, 0), sender)

                        ack_raw, _ = tx.recvfrom(128)
                        rtts.append((time.perf_counter() - t_s) * 1e6)
                        if kind == 'valid':
                            _, a_ep, a_nid, a_st, a_ver, _, _ = ACK_FRAME.unpack(ack_raw)
                            if (a_nid, a_ver, a_st) != (chosen, t, truth[chosen]):
                                stats['discrepancies'] += 1

                if rx_disp != expected or [v for _, v in rx_ver] != exp_ver:
                    stats['discrepancies'] += 1
                stats['checkpoints_verified'] += 1

    conn.close()
    if os.path.exists(db_path):
        os.remove(db_path)

    stats['avg_rtt_us'] = round(sum(rtts) / len(rtts), 2)
    with open(os.path.join(out_dir, 'verifikasi_udp_v2.json'), 'w') as f:
        json.dump(stats, f, indent=2)
    print(json.dumps(stats, indent=2))
    assert stats['discrepancies'] == 0, "UDP v2 verification discrepancy!"

if __name__ == '__main__':
    verify_udp_v2()
