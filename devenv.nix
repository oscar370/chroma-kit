{
  pkgs,
  lib,
  config,
  ...
}:
{
  # devenv.sh/languages/
  languages.javascript = {
    enable = true;
    bun.enable = true;
  };

  # See full reference at https://devenv.sh/reference/options/
}
