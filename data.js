const CAMPUS = {
  nodes: [
    { id: "internet",   name: "Internet",         icon: "cloud",    x: 90,  y: 250, kind: "wan",
      devices: 0,   status: "Unknown", info: "The outside world. Every attack starts from here.", defenses: [] },
    { id: "core",       name: "Core Router",      icon: "router",   x: 260, y: 250, kind: "core",
      devices: 1,   status: "Secure",  info: "The main gateway. All campus traffic passes through it.", defenses: ["Firewall", "ACL"] },
    { id: "cs",         name: "Computer Science", icon: "building", x: 460, y: 110, kind: "building",
      devices: 84,  status: "Warning", info: "Faculty network: staff PCs and exam servers.", defenses: ["Firewall"] },
    { id: "labs",       name: "Labs",             icon: "monitor",  x: 460, y: 250, kind: "building",
      devices: 120, status: "At Risk", info: "Student PCs, many with admin rights. Easy target.", defenses: ["VLAN"] },
    { id: "datacenter", name: "Data Center",      icon: "server",   x: 460, y: 390, kind: "building",
      devices: 12,  status: "Secure",  info: "The crown jewels: student records and grades database.", defenses: ["Firewall", "ACL", "VLAN"] },
    { id: "admin",      name: "Admin Building",   icon: "building", x: 660, y: 170, kind: "building",
      devices: 45,  status: "Warning", info: "HR and finance systems. Phishing arrives daily.", defenses: ["Firewall"] },
    { id: "wifi",       name: "Students WiFi",    icon: "wifi",     x: 660, y: 330, kind: "building",
      devices: 300, status: "At Risk", info: "Hundreds of phones and laptops on one open network.", defenses: [] }
  ],
  links: [
    ["internet", "core"],
    ["core", "cs"],
    ["core", "labs"],
    ["core", "datacenter"],
    ["cs", "admin"],
    ["labs", "wifi"],
    ["datacenter", "admin"]
  ]
};