export const STEAM_APPID_RESOURCE_FLAG = "NV_PACKAGE_STEAM_APPID_TXT";

export function getForgeExtraResources(
  env: Partial<Record<typeof STEAM_APPID_RESOURCE_FLAG, string | undefined>> =
    process.env
): string[] {
  return [
    "../dist",
    ...(env[STEAM_APPID_RESOURCE_FLAG] === "1" ? ["steam_appid.txt"] : [])
  ];
}
