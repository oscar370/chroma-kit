{
  pkgs,
  lib,
  config,
  inputs,
  ...
}:
let
  pkgs-playwright = import inputs.nixpkgs-playwright { system = pkgs.stdenv.system; };
  playwright-driver = pkgs-playwright.playwright-driver;
in
{
  # devenv.sh/basics/
  env = {
    PLAYWRIGHT_BROWSERS_PATH = "${playwright-driver.browsers}";
    PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS = true;
    PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD = 1;
  };

  # devenv.sh/languages/
  languages.javascript = {
    enable = true;
    bun.enable = true;

    lsp.package = pkgs.vtsls;
  };

  # devenv.sh/packages/
  packages = with pkgs; [
    vscode-langservers-extracted
    svelte-language-server
    tailwindcss-language-server
    package-version-server
  ];

  # devenv.sh/scripts/
  scripts.playwright-check.exec = ''
    nixVersion="${playwright-driver.version}"
    npmVersion="$(bun -e 'console.log(require("./node_modules/playwright-core/package.json").version)' 2>/dev/null)"

    if [ -z "$npmVersion" ]; then
      echo "Playwright not installed in node_modules (nix: $nixVersion). Run 'bun install'."
    elif [ "$nixVersion" != "$npmVersion" ]; then
      echo "Playwright mismatch: nix $nixVersion (devenv.yaml) vs npm $npmVersion (package.json)."
    else
      echo "Playwright $nixVersion (nix and npm match)"
    fi
  '';

  enterShell = ''
    playwright-check
  '';

  # See full reference at https://devenv.sh/reference/options/
}
