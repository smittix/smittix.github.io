#!/usr/bin/env bash
# Prepare one of James's photos for /photography/.
#
#   scripts/add-photo.sh ~/Pictures/IMG_1234.jpg harbour-dusk
#
# Writes static/images/photos/<name>.{jpg,webp} (2000px on the long edge) and
# <name>-thumb.{jpg,webp} (800x600 crop). ImageMagick's -strip removes all
# metadata (EXIF, GPS, camera serials, XMP); the script then checks that no
# GPS or camera tags survived. Needs ImageMagick and cwebp; exiftool for the
# check. Development tools only: nothing here runs on the site.
set -euo pipefail
src="$1"; name="$2"
out="$(cd "$(dirname "$0")/.." && pwd)/static/images/photos"
mkdir -p "$out"
magick "$src" -auto-orient -strip -resize '2000x2000>' -quality 85 -interlace JPEG "$out/$name.jpg"
magick "$src" -auto-orient -strip -resize '800x600^' -gravity center -extent 800x600 -quality 80 -interlace JPEG "$out/$name-thumb.jpg"
cwebp -quiet -metadata none -q 80 "$out/$name.jpg" -o "$out/$name.webp"
cwebp -quiet -metadata none -q 75 "$out/$name-thumb.jpg" -o "$out/$name-thumb.webp"
if command -v exiftool >/dev/null; then
  if exiftool -q -if '$gpslatitude or $gpsposition or $make or $model or $serialnumber' -p '$filename' "$out/$name"*.{jpg,webp} | grep .; then
    echo "metadata still present, not safe to publish" >&2; exit 1
  fi
fi
identify -format "$name: %w x %h\n" "$out/$name.jpg"
echo "Now add it to data/photos.yaml (file: $name, plus width, height and alt)."
