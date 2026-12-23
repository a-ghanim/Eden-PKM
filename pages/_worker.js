// orchard-reader.pages.dev, the public address. Everything is answered by the orchard-api Worker, so this never
// has to be deployed again when Orchard changes. How it was put up: README.md, "The public address".
export default { fetch: (request, env) => env.API.fetch(request) };
