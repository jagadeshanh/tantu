cask "tantu" do
  arch arm: "arm64", intel: "x64"

  version "1.0.0"
  sha256 arm:   "REPLACE_WITH_ARM64_DMG_SHA256",
         intel: "REPLACE_WITH_X64_DMG_SHA256"

  url "https://github.com/jagadeshanh/tantu/releases/download/v#{version}/Tantu-#{version}-#{arch}.dmg",
      verified: "github.com/jagadeshanh/tantu/"
  name "Tantu"
  desc "Open-source DataGrip-style database client for 10+ databases"
  homepage "https://github.com/jagadeshanh/tantu"

  livecheck do
    url :url
    strategy :github_latest
  end

  app "Tantu.app"

  zap trash: [
    "~/Library/Application Support/tantu",
    "~/Library/Application Support/Tantu",
    "~/Library/Preferences/app.tantu.desktop.plist",
    "~/Library/Saved Application State/app.tantu.desktop.savedState",
  ]
end
