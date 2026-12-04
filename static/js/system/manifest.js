const FALLBACK_APPS = [
  {
    name: "Home",
    url: "https://dhanur.me",
    icon: "fa-solid fa-house",
    minRole: "guest",
  },
  {
    name: "Projects",
    url: "https://dhanur.me/projects/",
    icon: "fa-solid fa-code",
    minRole: "guest",
  },
  {
    name: "Blog",
    url: "https://dhanur.me/blog/",
    icon: "fa-solid fa-pen-nib",
    minRole: "guest",
  },
  {
    name: "Links",
    url: "https://dhanur.me/links/",
    icon: "fa-solid fa-link",
    minRole: "guest",
  },
];

let manifestState = { version: "2", apps: FALLBACK_APPS };

function roleLevel(role) {
  if (role === "admin") return 2;
  if (role === "user") return 1;
  return 0;
}

export function getManifestSync() {
  return manifestState;
}

export function filterAppsByRole(apps, role = "guest") {
  const level = roleLevel(role);
  return (Array.isArray(apps) ? apps : []).filter(
    (app) => roleLevel(app?.minRole || "guest") <= level,
  );
}

export async function fetchManifest() {
  return manifestState;
}
