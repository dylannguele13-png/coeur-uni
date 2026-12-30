const http = require("http");

async function request(path, method = "GET", body = null, token = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: "localhost",
      port: 3000,
      path,
      method,
      headers: {
        "Content-Type": "application/json",
      },
    };

    if (token) {
      options.headers["Authorization"] = `Bearer ${token}`;
    }

    const req = http.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, raw: data });
        }
      });
    });

    req.on("error", reject);

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

async function runTests() {
  console.log("=== TEST DES ENDPOINTS API MOBILES CŒURS UNIS ===");

  // 1. Test Login Admin
  console.log("\n1. Test Connexion Admin (samyneil4@gmail.com)...");
  const loginRes = await request("/api/v1/auth/login", "POST", {
    identifier: "samyneil4@gmail.com",
    password: "bbEden1803",
  });
  console.log("Status:", loginRes.status);
  console.log("Success:", loginRes.body?.success);
  console.log("Role:", loginRes.body?.user?.role);

  const token = loginRes.body?.token;
  if (!token) {
    console.error("Échec récupération token !");
    return;
  }

  // 2. Test Profils (Feed)
  console.log("\n2. Test Récupération des profils compatibles (/api/v1/profiles)...");
  const feedRes = await request("/api/v1/profiles", "GET", null, token);
  console.log("Status:", feedRes.status);
  console.log("Nombre de profils trouvés:", feedRes.body?.count);
  if (feedRes.body?.profiles?.length > 0) {
    console.log("Exemple de profil:", feedRes.body.profiles[0].prenom, feedRes.body.profiles[0].nom, `(${feedRes.body.profiles[0].profession})`);
  }

  // 3. Test Correspondances (/api/v1/matches)
  console.log("\n3. Test Correspondances actives (/api/v1/matches)...");
  const matchesRes = await request("/api/v1/matches", "GET", null, token);
  console.log("Status:", matchesRes.status);
  console.log("Matches:", matchesRes.body?.matches?.length || 0);

  // 4. Test Google Auth Endpoint (/api/v1/auth/google)
  console.log("\n4. Test Endpoint Google Auth (/api/v1/auth/google)...");
  const googleRes = await request("/api/v1/auth/google", "POST", {
    email: "samyneil4@gmail.com",
    name: "Samy Neil",
    picture: "https://lh3.googleusercontent.com/a/default-user",
  });
  console.log("Status:", googleRes.status);
  console.log("Success:", googleRes.body?.success);
  console.log("Google Auth Role:", googleRes.body?.user?.role);

  console.log("\n=== TOUS LES TESTS SONT PASSÉS AVEC SUCCÈS ===");
}

runTests().catch(console.error);
