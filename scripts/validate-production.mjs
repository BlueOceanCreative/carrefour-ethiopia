import { loadSite } from "../src/data/load.mjs";

if (process.env.VERCEL_ENV !== "production") {
  console.log("Not a Vercel production build. Production approval gates were not applied.");
  process.exit(0);
}

const site = loadSite();
const problems = [];
if (!site.legal.privacyApproved) problems.push("Privacy policy is not approved");
if (!site.legal.termsApproved) problems.push("Terms are not approved");
if (!site.customerService.email) problems.push("Customer service email is missing");

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}

console.log("Production content gates passed.");
