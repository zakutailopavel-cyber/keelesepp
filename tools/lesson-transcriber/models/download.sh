#!/bin/sh
# Speaker separation models for „kontaktitund” (one `room` track): downloaded once from the official k2-fsa/sherpa-onnx
# GitHub releases. Free, no account, no token. Checked by SHA-256; a file already in place is kept.
#   pyannote segmentation 3.0 (MIT, exported to ONNX by k2-fsa)       ≈ 6 MB
#   WeSpeaker ResNet34-LM speaker embedding (Apache-2.0, VoxCeleb)    ≈ 27 MB
set -eu
DIR=$(cd "$(dirname "$0")" && pwd)
REL=https://github.com/k2-fsa/sherpa-onnx/releases/download
check() { # file sha256
  [ "$(shasum -a 256 "$1" | cut -d' ' -f1)" = "$2" ] || { echo "SHA-256 mismatch: $1" >&2; rm -f "$1"; exit 1; }
}
SEG="$DIR/sherpa-onnx-pyannote-segmentation-3-0/model.onnx"
if [ ! -f "$SEG" ]; then
  TMP=$(mktemp -d)
  curl -fsSL -o "$TMP/seg.tar.bz2" "$REL/speaker-segmentation-models/sherpa-onnx-pyannote-segmentation-3-0.tar.bz2"
  mkdir -p "$DIR/sherpa-onnx-pyannote-segmentation-3-0"
  tar -xjf "$TMP/seg.tar.bz2" -C "$TMP"
  cp "$TMP/sherpa-onnx-pyannote-segmentation-3-0/model.onnx" "$TMP/sherpa-onnx-pyannote-segmentation-3-0/LICENSE" "$DIR/sherpa-onnx-pyannote-segmentation-3-0/"
  rm -rf "$TMP"
fi
check "$SEG" 220ad67ca923bef2fa91f2390c786097bf305bceb5e261d4af67b38e938e1079
EMB="$DIR/wespeaker_en_voxceleb_resnet34_LM.onnx"
# the release tag is spelled „recongition” by k2-fsa
[ -f "$EMB" ] || curl -fsSL -o "$EMB" "$REL/speaker-recongition-models/wespeaker_en_voxceleb_resnet34_LM.onnx"
check "$EMB" ce2c5db3fb2c438f1d58de35577c951bc27ea0d41ef74968de4a480a1a59e39b
echo "diarization models ready in $DIR"
