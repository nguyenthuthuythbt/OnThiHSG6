# Dùng:  source tools/env.sh   (thêm Node + Java của dự án vào PATH cho cửa sổ Terminal hiện tại)
R="$(cd "$(dirname "${BASH_SOURCE[0]:-$0}")" && pwd)/runtime"
export JAVA_HOME="$R/jre/Contents/Home"
export PATH="$R/node/bin:$JAVA_HOME/bin:$PATH"
