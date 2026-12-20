# HMZ Remote 1.2

Original application, visual design, signal generation, Android bridge and packaging tools © 2026 HMZ Remote contributors. Released under GNU GPL v3.0. See LICENSE. Product marks identify compatible models only. No manufacturer endorsement or association is implied.

## Signal references

- Audio profiles with IDs aud… use device and command measurements from [Flipper Devices and contributors, audio.ir](https://github.com/flipperdevices/flipperzero-firmware/blob/dev/applications/main/infrared/resources/infrared/assets/audio.ir), GNU GPL v3. The app groups commands by model, combines some duplicate entries, supplies new button names and filters incomplete profiles. Data can be partial. Some source recordings have no separate pause or channel command.
- Reference for parsed IR data, [Flipper firmware protocols](https://github.com/flipperdevices/flipperzero-firmware/tree/dev/lib/infrared/encoder_decoder) and [Arduino-IRremote field descriptions](https://github.com/Arduino-IRremote/Arduino-IRremote#flipper-zero-codes).
- Car stereo command values from [Scott's Pioneer CXC3173 measurements](https://www.bmwgm5.com/IBUS.htm), [Arduino++](https://arduinoplusplus.wordpress.com/2021/11/26/ir-remote-codes/), [Bajdi](https://bajdi.com/arduino-ir-remote-control/), and recorded LIRC button values from [JVC RM-RK60](https://manuals.plus/devices/irdb/remote/jvc-rm-rk60), [Kenwood RC-601](https://manuals.plus/devices/irdb/remote/kenwood-rc-601), [Sony RM-X95](https://manuals.plus/devices/irdb/remote/sony-rm-x95), [Sony RM-X42](https://manuals.plus/devices/irdb/remote/sony-rm-x42), [Clarion RCB-177](https://manuals.plus/devices/irdb/remote/clarion-rcb-177) and [Alpine RUE-4185](https://manuals.plus/devices/irdb/remote/alpine-rue-4185).
- Lighting command numbers from [WLED remote mappings](https://github.com/wled/WLED/blob/main/wled00/ir_codes.h) and [Aloka lamp mappings](https://github.com/crankyoldgit/IRremoteESP8266/blob/master/src/ir_NEC.h).
- [Samsung TV](https://github.com/iwanders/IR_control/blob/master/ir_control/codes/samsung_tv.txt), [LG TV](https://gist.github.com/ledoge/ab78723efdaa00e6815e30d1792790fd), [Sony TV](https://github.com/marsfan/IR-Codes/blob/master/Hex/Sony%20Remote), [Hoffen fan](https://github.com/irplus-remote/irplus-codes.github.io/issues/491).
- Subsetted Noto Sans Arabic Regular and Bold, Google and Noto contributors. See NOTICE-fonts and OFL.txt for SIL Open Font License 1.1.

## Platform references

[Android ConsumerIrManager](https://developer.android.com/reference/android/hardware/ConsumerIrManager), [AudioManager](https://developer.android.com/reference/android/media/AudioManager), [DEX format](https://source.android.com/docs/core/runtime/dex-format) and [APK v2 format](https://source.android.com/docs/security/features/apksigning/v2).


## Additional references for the supplied Android example

The user's devices.json row format and Flipper importer outline have been adapted for this build. TV and receiver commands were checked against model-specific tables. Classic numeric codes use wire-order hexadecimal. A separate address and command use Flipper numeric conventions.

- [Sharp LC-40LE431U](https://gist.github.com/chesterbr/1aab4045db0dc029c41207fb395bbd6c), [Mitsubishi DIVA29](https://manuals.plus/devices/irdb/remote/mitsubishi-diva29), [Philips SBC RU 430](https://manuals.plus/devices/irdb/remote/philips-sbc-ru-430), [Denon RC-828](https://manuals.plus/devices/irdb/remote/denon-rc-828), [JVC RM-C601](https://manuals.plus/devices/irdb/remote/jvc-rm-c601).
- [Panasonic TV and soundbar codes](https://github.com/tasmota/docs-7.1/blob/master/Codes-for-IR-Remotes-%28for-YTF-IR-Bridge%29.md), [Apple TV IR](https://github.com/DominikPalo/docs-1/blob/master/Codes-for-IR-Remotes-%28for-YTF-IR-Bridge%29.md).
- [Denon and Sharp signal format](https://github.com/Arduino-IRremote/Arduino-IRremote/blob/master/src/ir_Denon.hpp), [Mitsubishi variants](https://github.com/crankyoldgit/IRremoteESP8266/blob/master/src/ir_Mitsubishi.cpp).
- The user supplied a snapshot of [Flipper-IRDB](https://github.com/Lucaslhm/Flipper-IRDB). Its CC0 notice is in `data/Flipper-LICENSE.txt` and in the APK assets. The source archive includes the IR recordings and license in `data/signals.zip`. All 9,001 IR files were scanned. The app contains 8,967 usable profiles from that snapshot. See `data/bank-report.json` for rejected records, partial imports and counts. Button labels and categories are adapted for the Persian interface. Exact duplicates within profiles are removed.
- RCA signal references from Flipper Devices, [timing constants](https://github.com/flipperdevices/flipperzero-firmware/blob/dev/lib/infrared/encoder_decoder/rca/infrared_protocol_rca_i.h) and [frame layout](https://github.com/flipperdevices/flipperzero-firmware/blob/dev/lib/infrared/encoder_decoder/rca/infrared_protocol_rca.c).
