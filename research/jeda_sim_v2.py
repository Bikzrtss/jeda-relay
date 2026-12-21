"""JEDA v2 Computational Research Suite (GOLDEN QUILL 2027).
Python 3.10+, stdlib + scipy.stats (for paired Wilcoxon test).
Backward-compatible with JEDA v1 (seeds 100..1099, 10 baseline policies, 9 baseline scenarios),
extended to 13 policies x 12 scenarios x 1,000 paired seeds = 156,000 policy evaluations,
plus full tau-threshold sensitivity sweep, Pareto cost-ratio phase analysis, Jain's fairness,
and starvation-bound verification.
"""
from random import Random
from statistics import mean, stdev
from math import sqrt, ceil
import csv, json, time, os, hashlib
import numpy as np
from scipy.stats import wilcoxon

N_BASE = 12
T_HORIZON = 180
LIFELINE_IDS = (0, 1, 2)  # 3 critical hospital/evacuation arterial corridors

POLICIES = [
    'Usia', 'Perubahan', 'Bonus6', 'Bonus8', 'Bonus12', 'BonusAsim',
    'JEDA18', 'Tutup', 'Bebas', 'JEDA-P', 'JEDA-PK', 'JEDA-PA', 'Opt-Biaya'
]

CASES = [
    'Dasar', 'Kanal50', 'ACK20', 'ACKblok', 'Lambat',
    'Serentak', 'Jarang', 'Pulih', 'Besar',
    'Gilbert', 'KoridorRS', 'Badai8'
]

FIELDS = [
    'salah', 'buka', 'tutup', 'tua',
    'maksBuka', 'maksUsia', 'palingTertinggal',
    'ditolak', 'kirim', 'saldo',
    'jainFresh', 'jainSlot', 'bukaRS', 'tutupRS',
    'riskRho3', 'riskRho5'
]

def analytical_tau(n, p, kappa=1.5):
    """Negative-Binomial full-cycle quantile threshold: ceil(N/p + kappa*sqrt(N*(1-p))/p)."""
    p_c = max(0.35, min(0.95, p))
    return int(ceil(n / p_c + kappa * sqrt(n * (1.0 - p_c)) / p_c))

def create_path(seed, case):
    """Generate deterministic paired stochastic trajectory for a given seed and scenario."""
    n = 24 if case == 'Besar' else N_BASE
    rng = Random(seed)
    fb = Random(seed + 1000000)
    x = [0] * n
    path = []
    # Gilbert-Elliott state (True = Good, False = Bad)
    ge_good = True
    flip_prob = 0.08 if case == 'Badai8' else 0.04
    for t in range(1, T_HORIZON + 1):
        x = [v ^ int(rng.random() < flip_prob) for v in x]
        if case == 'Serentak' and t == 65:
            x[:6] = [1] * 6
        if case == 'Gilbert':
            if ge_good:
                if rng.random() < 0.08:
                    ge_good = False
            else:
                if rng.random() < 0.18:
                    ge_good = True
            p = 0.90 if ge_good else 0.15
        else:
            p = 0.50 if case == 'Kanal50' else 0.80
            if case == 'Pulih' and t >= 71:
                p = min(0.80, 0.20 + 0.01 * (t - 71))
        link = (rng.random() < p) and not (51 <= t <= 70)
        ack = not (
            (case == 'ACK20' and fb.random() < 0.20) or
            (case == 'ACKblok' and 71 <= t <= 85)
        )
        delay = 3 if (case == 'Lambat' and fb.random() < 0.35) else 0
        sample = (case != 'Jarang') or (t % 5 == 0)
        path.append((t, x, link, ack, delay, sample))
    return path

def pick(mode, t, x, stamp, known, ackver, debt, tau=18, lifeline_set=frozenset(), n=12):
    """Select next corridor using ONLY sender-known ACK state (no ground-truth leakage)."""
    age = [t - u for u in ackver]
    cand = [i for i, v in enumerate(ackver) if stamp > v]
    if not cand:
        return None, debt

    # Fair rotated tie-breaker for upgraded policies vs deterministic index-0 for v1 exact parity
    if mode in ('JEDA-PK', 'JEDA-PA', 'Opt-Biaya'):
        key_age = lambda i: (age[i], -((i - t) % n))
    else:
        key_age = lambda i: age[i]

    head = max(cand, key=key_age)

    if mode == 'Usia':
        return head, False

    if mode.startswith('Bonus'):
        w = 6 if mode == 'BonusAsim' else int(mode[5:])
        return max(cand, key=lambda i: age[i] + (x[i] != known[i]) * (w + 6 * (mode == 'BonusAsim' and x[i] == 1))), False

    diff = [i for i in cand if x[i] != known[i]]

    if mode == 'Perubahan':
        return (max(diff, key=key_age) if diff else head), False

    if mode == 'Opt-Biaya':
        # Myopic asymmetric cost-optimal benchmark (c_FO=4.0, c_FC=1.0, lifeline w=2.0, c_age=0.25/min past tau)
        def score_opt(i):
            w_i = 2.0 if i in lifeline_set else 1.0
            s_err = 0.0
            if x[i] == 1 and known[i] == 0:
                s_err = 4.0 * w_i
            elif x[i] == 0 and known[i] == 1:
                s_err = 1.0 * w_i
            s_age = 0.25 * max(0, age[i] - tau + 1)
            return (s_err + s_age, age[i], -((i - t) % n))
        return max(cand, key=score_opt), False

    # Turn-borrowing family: JEDA-P, JEDA-PK, JEDA-PA
    is_borrow_family = mode in ('JEDA-P', 'JEDA-PK', 'JEDA-PA')
    if is_borrow_family and debt:
        return head, False

    expired = age[head] >= tau
    if expired and not (is_borrow_family or mode == 'Bebas'):
        return head, False

    if mode != 'JEDA18':
        if mode == 'JEDA-PK':
            # Critical set K*: all closures + reopening of designated lifeline corridors
            critical = [i for i in diff if (x[i] == 1) or (i in lifeline_set and x[i] == 0)]
            if critical:
                # Prioritize closure over lifeline reopen if tied, then age
                j = max(critical, key=lambda i: (1 if x[i] == 1 else 0, age[i], -((i - t) % n)))
                return j, (expired and j != head)
        else:
            closing = [i for i in diff if x[i] == 1]
            if closing:
                j = max(closing, key=key_age)
                return j, (is_borrow_family and expired and j != head)

    if expired and mode != 'Bebas':
        return head, False

    return (max(diff, key=key_age) if diff else head), False

def jain_index(vals):
    s = sum(vals)
    s2 = sum(v * v for v in vals)
    if s2 <= 1e-12:
        return 1.0
    return (s * s) / (len(vals) * s2)

def run_sim(path, mode, case='Dasar', tau_override=None, collect=False, collect_traj=False):
    n = len(path[0][1])
    known = [0] * n
    ackver = [0] * n
    remote = [0] * n
    seen = [0] * n
    streak = [0] * n
    bypos = [0] * n
    sent_bypos = [0] * n
    observed = [0] * n
    stamp = 0
    debt = False
    due = {}

    # Causal EWMA channel availability estimator q_t = 0.2*a_t + 0.8*q_{t-1}
    q_ewma = 0.80
    lifeline_set = frozenset(LIFELINE_IDS) if case == 'KoridorRS' else frozenset()

    a = b = old = maxrun = maxage = reject = sent = 0
    a_rs = b_rs = 0
    risk3 = risk5 = 0.0
    trace = []
    traj_buka = []
    traj_tutup = []
    traj_tua = []

    for t, truth, link, ack, delay, sample in path:
        # Update EWMA strictly causally from observed link slot a_t
        a_t = 1.0 if link else 0.0
        q_ewma = 0.2 * a_t + 0.8 * q_ewma

        if mode == 'JEDA-PA':
            tau_now = max(14, min(36, analytical_tau(n, q_ewma, kappa=1.5)))
        else:
            tau_now = 18 if tau_override is None else tau_override

        if sample:
            observed = truth
            stamp = t

        chosen = None
        if link:
            chosen, debt = pick(
                mode, t, observed, stamp, known, ackver, debt,
                tau=tau_now, lifeline_set=lifeline_set, n=n
            )
            if chosen is not None:
                sent += 1
                sent_bypos[chosen] += 1
                due.setdefault(t + delay, []).append((chosen, stamp, observed[chosen], ack))

        for j, version, v, confirm in due.pop(t, []):
            if version > seen[j]:
                remote[j] = v
                seen[j] = version
            else:
                reject += 1
            if confirm and seen[j] > ackver[j]:
                known[j] = remote[j]
                ackver[j] = seen[j]

        buka_t = tutup_t = tua_t = 0
        for i, v in enumerate(truth):
            since = t - seen[i]
            if since >= 18:
                old += 1
                bypos[i] += 1
                tua_t += 1
            if since > maxage:
                maxage = since
            w_i = 2.0 if (case == 'KoridorRS' and i in LIFELINE_IDS) else 1.0
            fo = 1 if (v == 1 and remote[i] == 0) else 0
            fc = 1 if (v == 0 and remote[i] == 1) else 0
            if fo:
                a += 1
                buka_t += 1
                streak[i] += 1
                if streak[i] > maxrun:
                    maxrun = streak[i]
                if i in LIFELINE_IDS:
                    a_rs += 1
            else:
                streak[i] = 0
                if fc:
                    b += 1
                    tutup_t += 1
                    if i in LIFELINE_IDS:
                        b_rs += 1
            age_pen = 0.10 * max(0, since - 18)
            risk3 += w_i * (3.0 * fo + 1.0 * fc) + age_pen
            risk5 += w_i * (5.0 * fo + 1.0 * fc) + age_pen

        if collect_traj:
            traj_buka.append(100.0 * buka_t / n)
            traj_tutup.append(100.0 * tutup_t / n)
            traj_tua.append(100.0 * tua_t / n)
        if collect:
            trace.append([
                t, truth[:], remote[:], seen[:], chosen, int(debt), int(link),
                sum(u != v for u, v in zip(truth, remote)),
                round(q_ewma, 4), tau_now
            ])

    pct = 100.0 / (n * T_HORIZON)
    pct_rs = 100.0 / (len(LIFELINE_IDS) * T_HORIZON)
    fresh_rates = [1.0 - (bp / T_HORIZON) for bp in bypos]
    jf = jain_index(fresh_rates)
    js = jain_index(sent_bypos)

    metrics = [
        (a + b) * pct,          # salah
        a * pct,                # buka
        b * pct,                # tutup
        old * pct,              # tua
        float(maxrun),          # maksBuka
        float(maxage),          # maksUsia
        100.0 * max(bypos) / T_HORIZON,  # palingTertinggal
        float(reject),          # ditolak
        float(sent),            # kirim
        float(int(debt)),       # saldo
        jf,                     # jainFresh
        js,                     # jainSlot
        a_rs * pct_rs,          # bukaRS
        b_rs * pct_rs,          # tutupRS
        risk3 / (n * T_HORIZON),# riskRho3
        risk5 / (n * T_HORIZON) # riskRho5
    ]
    if collect and collect_traj:
        return metrics, trace, (traj_buka, traj_tutup, traj_tua)
    if collect:
        return metrics, trace
    if collect_traj:
        return metrics, (traj_buka, traj_tutup, traj_tua)
    return metrics

def ci95(xs):
    m = mean(xs)
    s = stdev(xs) if len(xs) > 1 else 0.0
    half = 1.96 * s / sqrt(len(xs))
    return [round(m, 5), round(m - half, 5), round(m + half, 5)]

def paired_test(a_list, b_list):
    diffs = [x - y for x, y in zip(a_list, b_list)]
    res = ci95(diffs)
    nonzero = [d for d in diffs if abs(d) > 1e-12]
    if len(nonzero) >= 10:
        stat, pval = wilcoxon(nonzero)
        p_out = float(pval)
    else:
        p_out = 1.0
    return res + [round(p_out, 8)]

def run_tau_sweep(out_dir):
    """Run full tau sensitivity sweep (1,000 paired seeds) on Dasar, Kanal50, Besar."""
    taus = [6, 9, 12, 14, 15, 16, 18, 20, 22, 24, 30, 36]
    sweep = {}
    for case in ('Dasar', 'Kanal50', 'Besar'):
        paths = [create_path(s, case) for s in range(100, 1100)]
        sweep[case] = {}
        for tau in taus:
            rows_p = [run_sim(p, 'JEDA-P', case=case, tau_override=tau) for p in paths]
            rows_18 = [run_sim(p, 'JEDA18', case=case, tau_override=tau) for p in paths]
            sweep[case][str(tau)] = {
                'JEDA-P': {
                    'buka': ci95([r[1] for r in rows_p]),
                    'tutup': ci95([r[2] for r in rows_p]),
                    'tua': ci95([r[3] for r in rows_p]),
                    'salah': ci95([r[0] for r in rows_p]),
                    'palingTertinggal': ci95([r[6] for r in rows_p]),
                    'jainFresh': ci95([r[10] for r in rows_p]),
                    'riskRho3': ci95([r[14] for r in rows_p]),
                    'riskRho5': ci95([r[15] for r in rows_p]),
                },
                'JEDA-tau': {
                    'buka': ci95([r[1] for r in rows_18]),
                    'tua': ci95([r[3] for r in rows_18]),
                }
            }
        print(f"[SWEEP] {case} done; analytical_tau={analytical_tau(24 if case=='Besar' else 12, 0.50 if case=='Kanal50' else 0.80)}", flush=True)
    with open(os.path.join(out_dir, 'tau_sweep.json'), 'w') as f:
        json.dump(sweep, f, indent=1)
    return sweep

def main():
    t0 = time.time()
    out_dir = os.path.dirname(os.path.abspath(__file__))
    out = {}
    traj_acc = {
        pol: {m: np.zeros(T_HORIZON) for m in ('buka', 'tutup', 'tua')}
        for pol in ('Usia', 'JEDA18', 'Tutup', 'Bebas', 'JEDA-P', 'JEDA-PK', 'JEDA-PA', 'Opt-Biaya')
    }
    traj_gilbert = {
        pol: {m: np.zeros(T_HORIZON) for m in ('buka', 'tua')}
        for pol in ('JEDA18', 'Bebas', 'JEDA-P', 'JEDA-PA')
    }

    csv_path = os.path.join(out_dir, 'hasil_uji_v2.csv')
    with open(csv_path, 'w', newline='') as fcsv:
        w = csv.writer(fcsv)
        w.writerow(['kondisi', 'seed', 'metode'] + FIELDS)

        for case in CASES:
            rows = {k: [] for k in POLICIES}
            for seed in range(100, 1100):
                path = create_path(seed, case)
                for k in POLICIES:
                    need_traj = (case == 'Dasar' and k in traj_acc) or (case == 'Gilbert' and k in traj_gilbert)
                    if need_traj:
                        vals, (tb, tt, tu) = run_sim(path, k, case=case, collect_traj=True)
                        if case == 'Dasar':
                            traj_acc[k]['buka'] += tb
                            traj_acc[k]['tutup'] += tt
                            traj_acc[k]['tua'] += tu
                        else:
                            traj_gilbert[k]['buka'] += tb
                            traj_gilbert[k]['tua'] += tu
                    else:
                        vals = run_sim(path, k, case=case)
                    rows[k].append(vals)
                    w.writerow([case, seed, k] + [round(v, 6) for v in vals])

            stats = {}
            for k, values in rows.items():
                cols = list(zip(*values))
                stats[k] = {f: ci95(col) for f, col in zip(FIELDS, cols)}
                stats[k]['vsP'] = {
                    f: paired_test([r[FIELDS.index(f)] for r in rows['JEDA-P']], [r[FIELDS.index(f)] for r in values])
                    for f in ['salah', 'buka', 'tutup', 'tua', 'maksBuka', 'palingTertinggal', 'jainFresh', 'riskRho3', 'riskRho5']
                }
                stats[k]['vsPA'] = {
                    f: paired_test([r[FIELDS.index(f)] for r in rows['JEDA-PA']], [r[FIELDS.index(f)] for r in values])
                    for f in ['salah', 'buka', 'tutup', 'tua', 'maksBuka', 'palingTertinggal', 'jainFresh', 'riskRho3', 'riskRho5']
                }
                stats[k]['vsPK'] = {
                    f: paired_test([r[FIELDS.index(f)] for r in rows['JEDA-PK']], [r[FIELDS.index(f)] for r in values])
                    for f in ['salah', 'buka', 'tutup', 'tua', 'bukaRS', 'tutupRS', 'riskRho3', 'riskRho5']
                }
            out[case] = stats
            print(
                f"[{case:10s}] "
                f"JEDA18(B={stats['JEDA18']['buka'][0]:.2f},U={stats['JEDA18']['tua'][0]:.2f}) | "
                f"Bebas(B={stats['Bebas']['buka'][0]:.2f},U={stats['Bebas']['tua'][0]:.2f},W={stats['Bebas']['palingTertinggal'][0]:.2f}) | "
                f"JEDA-P(B={stats['JEDA-P']['buka'][0]:.2f},D={stats['JEDA-P']['tutup'][0]:.2f},U={stats['JEDA-P']['tua'][0]:.2f},W={stats['JEDA-P']['palingTertinggal'][0]:.2f}) | "
                f"JEDA-PK(B={stats['JEDA-PK']['buka'][0]:.2f},D_RS={stats['JEDA-PK']['tutupRS'][0]:.2f},U={stats['JEDA-PK']['tua'][0]:.2f}) | "
                f"JEDA-PA(B={stats['JEDA-PA']['buka'][0]:.2f},U={stats['JEDA-PA']['tua'][0]:.2f}) | "
                f"Opt(B={stats['Opt-Biaya']['buka'][0]:.2f},U={stats['Opt-Biaya']['tua'][0]:.2f})",
                flush=True
            )

    # Save summary JSON
    with open(os.path.join(out_dir, 'ringkas_v2.json'), 'w') as f:
        json.dump(out, f, indent=1)

    # Save average trajectories
    npz_dict = {}
    for pol, d in traj_acc.items():
        for m, arr in d.items():
            npz_dict[f"Dasar_{pol}_{m}"] = arr / 1000.0
    for pol, d in traj_gilbert.items():
        for m, arr in d.items():
            npz_dict[f"Gilbert_{pol}_{m}"] = arr / 1000.0
    np.savez_compressed(os.path.join(out_dir, 'traj_v2.npz'), **npz_dict)

    # Save detailed seed-100 traces for interactive web replay
    traces = {}
    p100 = create_path(100, 'Dasar')
    for k in ('Usia', 'JEDA18', 'Tutup', 'Bebas', 'JEDA-P', 'JEDA-PK', 'JEDA-PA', 'Opt-Biaya'):
        traces[k] = run_sim(p100, k, case='Dasar', collect=True)[1]
    with open(os.path.join(out_dir, 'jejak_v2.json'), 'w') as f:
        json.dump(traces, f, separators=(',', ':'))

    # Run tau sensitivity sweep
    run_tau_sweep(out_dir)

    # Compute cost-ratio phase sweep across rho = c_FO / c_FC in [1, 2, 3, 4, 5, 6, 8, 10]
    phase_data = {}
    for case in ('Dasar', 'KoridorRS', 'Gilbert', 'Besar'):
        phase_data[case] = {}
        for rho in [1, 2, 3, 4, 5, 6, 8, 10]:
            scores = {}
            for k in POLICIES:
                b_m = out[case][k]['buka'][0]
                d_m = out[case][k]['tutup'][0]
                u_m = out[case][k]['tua'][0]
                w_m = out[case][k]['palingTertinggal'][0]
                # Composite risk with age penalty alpha_u = 0.5 on worst-node excess
                scores[k] = round(rho * b_m + 1.0 * d_m + 0.5 * u_m, 4)
            phase_data[case][str(rho)] = scores
    with open(os.path.join(out_dir, 'phase_rho.json'), 'w') as f:
        json.dump(phase_data, f, indent=1)

    print(f"ALL SIMULATIONS COMPLETE in {time.time() - t0:.1f}s!", flush=True)

if __name__ == '__main__':
    main()
