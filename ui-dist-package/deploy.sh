# LAB: packs the dist package. A real release script would end with "npm publish ." instead of "npm pack .".
cd "${0%/*}"

# take the version of the main package
UI_VERSION=$(node -p "require('../package.json').version")
sed -i "s|\$\$VERSION|$UI_VERSION|g" package.json

# copy the built files over the package folder
cp ../dist/* .
cp ../LICENSE .
cp ../NOTICE .

npm pack .
