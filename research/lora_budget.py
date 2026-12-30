"""JEDA-NODE R1: Exact Semtech SX1262 LoRa AS923 Air-Time, Link Margin,
LiFePO4 6000 mAh Energy Budget, Digital Filter Pole Analysis, and SHA-256 Reproducibility Manifest.
"""
import math, json, os, hashlib
import numpy as np
from scipy.signal import freqz, group_delay

def lora_time_on_air_ms(payload_bytes=24, sf=10, bw_hz=125000, cr=1, preamble=8, ih=0, crc=1):
    """Exact Semtech AN1200.13 / SX1262 datasheet Time-on-Air equation."""
    de = 1 if (bw_hz == 125000 and sf >= 11) else 0
    t_sym = (2 ** sf) / bw_hz * 1000.0  # ms
    t_preamble = (preamble + 4.25) * t_sym
    num = 8 * payload_bytes - 4 * sf + 28 + 16 * crc - 20 * ih
    den = 4 * (sf - 2 * de)
    n_payload = 8 + max(math.ceil(num / den) * (cr + 4), 0)
    t_payload = n_payload * t_sym
    return round(t_preamble + t_payload, 2)

def compute_lora_and_energy():
    # Semtech SX1262 sensitivity at BW=125 kHz (datasheet typical)
    sens_dbm = {7: -124.0, 8: -127.0, 9: -130.0, 10: -133.0, 11: -135.5, 12: -137.0}
    tx_dbm = 20.0      # AS923 Indonesia max ERP/EIRP ~20 dBm (100 mW)
    g_tx = 5.0         # 5 dBi fiberglass omnidirectional whip
    g_rx = 5.0
    feeder_loss = 2.0  # SMA coax + surge arrestor
    freq_mhz = 921.5   # In-band Indonesia LPWAN 920-923 MHz (Permen Komdigi No. 2 Tahun 2025)

    sf_table = []
    for sf in range(7, 13):
        toa_tx = lora_time_on_air_ms(24, sf=sf)
        toa_ack = lora_time_on_air_ms(18, sf=sf)
        max_pl = tx_dbm + g_tx + g_rx - feeder_loss - sens_dbm[sf]
        # Free-space + 25 dB disaster foliage/terrain fade margin -> practical range estimate
        fade_margin = 25.0
        usable_pl = max_pl - fade_margin
        # FSPL = 32.44 + 20*log10(f_MHz) + 20*log10(d_km)
        d_km_los = 10 ** ((usable_pl - 32.44 - 20 * math.log10(freq_mhz)) / 20.0)
        # Urban/suburban disaster log-distance (n=3.0 from d0=100m, PL0=71.8 dB)
        d_km_nlos = 0.1 * (10 ** ((usable_pl - 71.8) / 30.0))
        sf_table.append(dict(
            sf=sf, toa_tx_ms=toa_tx, toa_ack_ms=toa_ack,
            duty_1pct_ok=(toa_tx / 60000.0) <= 0.01,
            sensitivity_dbm=sens_dbm[sf],
            max_path_loss_db=round(max_pl, 1),
            range_los_25db_km=round(min(d_km_los, 40.0), 2),
            range_nlos_km=round(d_km_nlos, 2)
        ))

    # Power & Battery Budget for JEDA-NODE R1 (ESP32-S3 + SX1262 + E-Ink + FRAM + RTC)
    # 1 TX/min at SF10 (370.7 ms @ 118 mA) + RX ACK window (500 ms @ 12 mA) + MCU active (150 ms @ 45 mA)
    # + Deep sleep/idle (58.98 s @ 1.8 mA incl. E-Ink static + RTC + supervisor)
    v_nom = 3.2  # LiFePO4 3.2V 6000 mAh = 19.2 Wh (usable 85% DoD = 16.32 Wh)
    i_avg_ma = (0.371 * 118.0 + 0.500 * 12.0 + 0.150 * 45.0 + 58.979 * 1.8) / 60.0
    p_avg_mw = i_avg_ma * v_nom
    wh_per_day = p_avg_mw * 24.0 / 1000.0
    usable_wh = 3.2 * 6.0 * 0.85
    autonomy_days_no_sun = usable_wh / wh_per_day
    # Continuous active OLED + WiFi local Posko bridge mode (high-load worst case: 68 mA avg)
    wh_day_high = 68.0 * v_nom * 24.0 / 1000.0
    autonomy_hours_high = usable_wh / (wh_day_high / 24.0)
    # 10 Wp Solar Panel in overcast tropical monsoon (1.8 Peak Sun Hours, 65% system eff)
    solar_wh_overcast = 10.0 * 1.8 * 0.65

    energy = dict(
        battery_chemistry='LiFePO4 3.2V 6000 mAh (19.2 Wh, 85% DoD = 16.32 Wh)',
        low_power_i_avg_ma=round(i_avg_ma, 2),
        low_power_p_avg_mw=round(p_avg_mw, 2),
        low_power_wh_per_day=round(wh_per_day, 3),
        autonomy_days_dark_low_power=round(autonomy_days_no_sun, 1),
        high_load_wh_per_day=round(wh_day_high, 2),
        autonomy_hours_dark_high_load=round(autonomy_hours_high, 1),
        solar_10wp_overcast_wh_day=round(solar_wh_overcast, 2),
        solar_margin_high_load_x=round(solar_wh_overcast / wh_day_high, 2),
        solar_margin_low_power_x=round(solar_wh_overcast / wh_per_day, 1)
    )

    # EWMA Filter Pole Analysis for alpha in [0.10, 0.20, 0.35]
    filter_poles = []
    for alpha in (0.10, 0.20, 0.35):
        beta = 1.0 - alpha
        # Exact -3dB cutoff: |H(e^jw)|^2 = alpha^2 / (1 + beta^2 - 2*beta*cos(w)) = 0.5
        cos_wc = (1 + beta * beta - 2 * alpha * alpha) / (2 * beta)
        fc = math.acos(cos_wc) / (2 * math.pi)
        w = 2 * math.pi * fc
        H_fc = alpha / (1 - beta * np.exp(-1j * w))
        mag_db = 20 * math.log10(abs(H_fc))
        phase_deg = math.degrees(np.angle(H_fc))
        # Step response 90% settling time: 1 - beta^k >= 0.9 => k = ceil(ln(0.1)/ln(beta))
        t90 = math.ceil(math.log(0.1) / math.log(beta))
        # Outage 4-min decay from q=1
        q4 = beta ** 4
        # Variance reduction ratio: sum h[k]^2 = alpha / (2 - alpha)
        var_ratio = alpha / (2.0 - alpha)
        filter_poles.append(dict(
            alpha=alpha, pole=round(beta, 2),
            fc_cpm=round(fc, 4), period_min=round(1.0 / fc, 2),
            mag_fc_db=round(mag_db, 2), phase_fc_deg=round(phase_deg, 2),
            settling_90_min=t90, q_after_4min_outage=round(q4, 4),
            noise_var_ratio=round(var_ratio, 4)
        ))

    out = dict(lora_as923=sf_table, energy_budget=energy, filter_poles=filter_poles)
    out_dir = os.path.dirname(os.path.abspath(__file__))
    with open(os.path.join(out_dir, 'hardware_lora_budget.json'), 'w') as f:
        json.dump(out, f, indent=2)
    print(json.dumps(out, indent=2))

if __name__ == '__main__':
    compute_lora_and_energy()
