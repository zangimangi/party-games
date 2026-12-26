// The adopted ojisan photo set (12 fictional men, ID-photo style).
// The user-approved PNGs were converted to JPEG (quality 80, 396x396) and
// stored next to this file as base64 text (images/ojisan_XX.txt), so the
// repository stays text-only for snapshot pushes while the built bundle
// still embeds every photo as a data URL — no separate binary upload and
// no missing images on the published page.
import b01 from './images/ojisan_01.txt?raw'
import b02 from './images/ojisan_02.txt?raw'
import b03 from './images/ojisan_03.txt?raw'
import b04 from './images/ojisan_04.txt?raw'
import b05 from './images/ojisan_05.txt?raw'
import b06 from './images/ojisan_06.txt?raw'
import b07 from './images/ojisan_07.txt?raw'
import b08 from './images/ojisan_08.txt?raw'
import b09 from './images/ojisan_09.txt?raw'
import b10 from './images/ojisan_10.txt?raw'
import b11 from './images/ojisan_11.txt?raw'
import b12 from './images/ojisan_12.txt?raw'

const toDataUrl = (base64: string) => `data:image/jpeg;base64,${base64.trim()}`

export const OJISAN_IMAGES: string[] = [
  b01, b02, b03, b04, b05, b06, b07, b08, b09, b10, b11, b12,
].map(toDataUrl)

export const OJISAN_COUNT = OJISAN_IMAGES.length
