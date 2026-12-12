import type { AuthorSlug } from "./authors";
import { RULE_CATALOG_TOTAL, SERVICES, CSPM_POSTURE_RULES, FRAMEWORKS, SAAS_PLATFORMS, FACTS_LAST_VERIFIED, fmt } from "@/lib/product-facts";

export type BlogPost = {
  slug: string;
  title: string;
  /** Optional <title> for search results (aim for 60 characters or fewer, no suffix added). The H1 keeps `title`. */
  seoTitle?: string;
  category: string;
  /** Topic tags. Related posts are picked by category first, then shared tags. */
  tags?: string[];
  excerpt: string;
  /** Who put their name on it — see src/data/authors.ts. */
  author: AuthorSlug;
  /** Optional second name: checked the piece, did not write it. */
  reviewedBy?: AuthorSlug;
  date: string;
  /** Last substantive change; emitted as dateModified and shown in the byline. */
  updated?: string;
  readTime: string;
  /** Markdown-ish content rendered by Prose. The free plan CTA is appended to every body. */
  body?: string;
};

// Shared, fact-keyed copy (marketing/facts/product.yaml, limits.yaml; checked 27 Nov 2026).
// Edit here once instead of in every post.
export const ONAM_AT_A_GLANCE = `We are the newest company on this list, so here are the facts. Posture scanning connects through read-only cloud roles, and agentless workload scanning runs inside your account. Posture rules cover seven clouds (AWS, Azure, Google Cloud, OCI, Alibaba Cloud, IBM Cloud and Kubernetes): ${fmt(RULE_CATALOG_TOTAL)} rule definitions across ${fmt(SERVICES)} cloud services as the all-cloud totals, ${fmt(CSPM_POSTURE_RULES)} of them CSPM posture rule definitions. These are definitions, not working checks: the catalogue includes rules that are switched off or have no check yet, and we publish the per-cloud breakdown. Engines write into one security graph, so an attack path can start in one cloud and end in another. Each finding gets a FAIR-style loss estimate for ranking (FAIR is published by The Open Group as the O-RT and O-RA standards); it is a per-finding estimate, not a price for a whole route and not a prediction. Compliance covers ${FRAMEWORKS} frameworks: 119 with automated checks, 25 attestation-only. SaaS posture covers ${SAAS_PLATFORMS} platforms, included in the plan. These figures come from our published fact set, last checked on ${new Date(`${FACTS_LAST_VERIFIED}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}.`;

export const ONAM_PRICES = "Our prices are public: $20 per unit a month for Complete, which includes data security; $14 per unit a month for Posture; and $39 per active developer a month for code security, with a 25-unit minimum. There is no time-limited trial. Instead there is a [free plan](/start-free) of up to 25 units with API-based scanning only, and a [free one-time audit scan](/audit-scan) of one cloud account.";

/** The closing call to action every post ends with. */
export function freePlanCta(slug: string) {
  return `
## Try it on your own cloud

**Start free.** The free plan covers up to 25 units of cloud security, with API-based scanning only: posture (CSPM), identity and permissions (CIEM), data stores found through cloud APIs (DSPM checks, no content classification) and AI-SPM. Posture scanning connects through read-only cloud roles, the free plan deploys no agent or scanner, and no card is needed. Register, and the team emails you the login.

**[Start free](/start-free?from=/resources/blog/${slug})** · [Book a demo](/request-demo)
`;
}

const POSTS: BlogPost[] = [
  {
    slug: "secure-ollama-on-kubernetes",
    title: "How to secure Ollama on Kubernetes",
    seoTitle: "How to Secure Ollama on Kubernetes (Port 11434 Guide)",
    category: "AI Security",
    tags: ["ai-security","kubernetes","ollama","self-hosted-ai","networkpolicy"],
    excerpt: "Ollama's API has no login, and its container listens on 0.0.0.0:11434. Commands to find every Ollama in your cluster, test who can reach it, and close it off.",
    author: "anup-yadav",
    date: "November 28, 2026",
    readTime: "9 min",
    body: `
:::answer
To secure Ollama on Kubernetes, keep its Service internal (ClusterIP, no NodePort, LoadBalancer or open Ingress), add a NetworkPolicy that lets only named client pods reach port 11434, and put an authenticating proxy in front of anything that has to come from further away. Ollama's local API has no authentication of its own, and the official container image listens on all interfaces, so your network rules are the only lock.
:::

Running Ollama on Kubernetes is easy, and that is how it gets exposed. The Ollama API has no login. Inside a cluster, any pod that can reach the Service can use it. This guide shows how to find every Ollama you run, test who can reach it, and close it off with commands you can copy today.

*Every Ollama behaviour below is quoted from Ollama's own documentation or repository, read on 28 November 2026. Run the probe commands only against clusters you own or are authorised to test.*

## What an attacker sees (a hypothetical)

This is a thought experiment, not an incident. Someone has a shell in one pod of your cluster, say a web app with an old dependency. They do not know you run Ollama, and they do not need to.

1. They try the obvious name and port: \`curl http://ollama:11434/api/version\`. A version number comes back.
2. \`GET /api/tags\` lists every model on the server. \`GET /api/ps\` shows which ones are loaded in GPU memory right now.
3. \`POST /api/generate\` runs prompts on your GPUs. \`POST /api/pull\` downloads models from the Ollama library onto your volume. \`DELETE /api/delete\` removes "a model and its data", including the one your team fine-tuned.

None of this is an exploit. Every call is in the [Ollama API reference](https://docs.ollama.com/api), working as designed. The question is only who can reach it.

## Why Ollama is open inside a cluster

Three documented defaults line up:

- **On a laptop, Ollama is local only.** "Ollama binds 127.0.0.1 port 11434 by default. Change the bind address with the \`OLLAMA_HOST\` environment variable" ([Ollama FAQ](https://docs.ollama.com/faq)).
- **In a container, it listens everywhere.** The official image sets \`ENV OLLAMA_HOST=0.0.0.0:11434\` and \`EXPOSE 11434\` ([Ollama Dockerfile](https://github.com/ollama/ollama/blob/main/Dockerfile)). That is what lets a Kubernetes Service reach the pod at all.
- **There is no login on the API.** "The local API at \`http://localhost:11434\` does not require authentication." API keys exist only for Ollama's hosted cloud API ([Ollama authentication docs](https://docs.ollama.com/api/authentication)).

Kubernetes adds the fourth piece: "By default, a pod is non-isolated for ingress; all inbound connections are allowed" ([Kubernetes NetworkPolicy docs](https://kubernetes.io/docs/concepts/services-networking/network-policies/)). So with no NetworkPolicy, every pod in every namespace can call your Ollama. A NodePort, LoadBalancer or Ingress widens that to your network or the internet.

The internet-facing version of this is measurable. On 1 September 2025, Cisco Talos reported finding 1,139 exposed Ollama instances through Shodan, 214 of them "actively hosting and responding to requests with live models" ([Cisco blog](https://blogs.cisco.com/security/detecting-exposed-llm-servers-shodan-case-study-on-ollama)). The in-cluster version does not show up on Shodan, which is why you have to look for it yourself.

## Find every Ollama in your cluster

Read-only commands. They need only \`get\` and \`list\` permissions.

\`\`\`bash
# 1. Every pod running an Ollama image, in every namespace
kubectl get pods -A -o custom-columns='NAMESPACE:.metadata.namespace,POD:.metadata.name,IMAGE:.spec.containers[*].image' | grep -i ollama

# 2. Every Service that targets port 11434, and its type
kubectl get svc -A -o custom-columns='NAMESPACE:.metadata.namespace,NAME:.metadata.name,TYPE:.spec.type,PORT:.spec.ports[*].port,TARGET:.spec.ports[*].targetPort' | grep -E '11434|NAMESPACE'

# 3. Anything reachable from outside the cluster
kubectl get svc -A | grep -E 'LoadBalancer|NodePort'
kubectl get ingress -A

# 4. Where OLLAMA_HOST is set explicitly
kubectl get pods -A -o yaml | grep -n -A1 'OLLAMA_HOST'

# 5. Is there any NetworkPolicy in the namespace? (replace ai with yours)
kubectl get networkpolicy -n ai
\`\`\`

Step 1 matters because a Service does not have to use port 11434. A Service on port 80 with target port 11434 is still Ollama. If step 5 returns nothing, every pod in the cluster can reach it.

## Test it the way an attacker would

Start a throwaway pod in a different namespace and call the API. If it answers, so would any compromised pod in that namespace.

\`\`\`bash
kubectl run np-probe -n default --rm -it --restart=Never --image=curlimages/curl -- curl -s -m 5 http://ollama.ai.svc.cluster.local:11434/api/tags
\`\`\`

Replace \`ollama.ai\` with your Service name and namespace. A JSON list of models means the door is open. A timeout after you apply the policies below means it is closed. For a LoadBalancer or Ingress, run the same \`curl\` from a machine outside your network.

## How exposed is yours?

| How Ollama is published | Who can call the API | What to do |
| --- | --- | --- |
| ClusterIP, no NetworkPolicy | Every pod in the cluster | Add default-deny plus an allow rule for named clients |
| ClusterIP with NetworkPolicy, enforced | Only the pods you allowed | Re-test after every policy or label change |
| NodePort | Anyone who can reach a node's IP | Change to ClusterIP |
| LoadBalancer | Anyone who can reach the load balancer, possibly the internet | Change to ClusterIP, or put an authenticating proxy in front |
| Ingress with no auth | Anyone who can reach the Ingress host | Add authentication at the Ingress or proxy |
| \`kubectl port-forward\` only | Whoever has kubectl access to the namespace | Fine for testing; that access is governed by RBAC |

## Fix it in four steps

:::steps Lock down Ollama
### 1. Keep the Service internal
Use \`type: ClusterIP\` and no Ingress. If someone outside the cluster needs Ollama, route them through step 3 rather than a raw LoadBalancer.

### 2. Deny by default, then allow named clients
Apply both policies in Ollama's namespace. The first blocks all inbound traffic to every pod in the namespace. The second lets only pods labelled \`ollama-client: "true"\` in the \`chat-app\` namespace reach port 11434. Kubernetes sets the \`kubernetes.io/metadata.name\` label on every namespace, so you can target one by name.

\`\`\`yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny-ingress
  namespace: ai
spec:
  podSelector: {}
  policyTypes:
  - Ingress
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: ollama-allow-clients
  namespace: ai
spec:
  podSelector:
    matchLabels:
      app: ollama
  policyTypes:
  - Ingress
  ingress:
  - from:
    - namespaceSelector:
        matchLabels:
          kubernetes.io/metadata.name: chat-app
      podSelector:
        matchLabels:
          ollama-client: "true"
    ports:
    - protocol: TCP
      port: 11434
\`\`\`

Check that \`app: ollama\` matches your pod labels with \`kubectl get pods -n ai --show-labels\`.

### 3. Put a login in front of anything wider
Ollama has no API key on its local API, so authentication has to live in front of it. Ollama's FAQ shows it running behind a reverse proxy such as Nginx. Use your Ingress controller's authentication or an authenticating proxy, and keep Ollama itself on ClusterIP. A tighter variant: run the proxy as a sidecar and set \`OLLAMA_HOST=127.0.0.1:11434\` on the Ollama container, so the proxy is the only thing listening on the pod IP; point the Service and any health probes at the proxy's port.

### 4. Re-run the probe
Run the \`np-probe\` command again from a namespace you did not allow. It should time out. Run it from an allowed pod and it should answer.
:::

:::ledger
yes: What a NetworkPolicy fixes
no: What it does not fix
+ Stops pods you did not allow from reaching port 11434
+ Turns "every pod in the cluster" into a list you chose
+ Works without changing Ollama or its image
- It adds no login: any allowed pod can still pull, run and delete models
- "Creating a NetworkPolicy resource without a controller that implements it will have no effect", so confirm your network plugin enforces it
- Behaviour for traffic arriving through load balancers and ingress, where source IPs are rewritten, depends on your plugin and cloud
:::

The last two points are from the [Kubernetes NetworkPolicy docs](https://kubernetes.io/docs/concepts/services-networking/network-policies/). They are why step 4 is a real test from a real pod, not a read of the YAML.

:::card Ollama on Kubernetes: the two-minute check
Image: Found every pod running an Ollama image, not only Services named "ollama"
Service: ClusterIP only; no NodePort, LoadBalancer or open Ingress
Policy: Default-deny ingress in the namespace, plus one allow rule for named clients on 11434
Enforcement: Your network plugin enforces NetworkPolicy, proven by the probe pod timing out
Wider access: Anything from outside the namespace goes through an authenticating proxy
Re-test: The probe runs again after every policy, label or chart change
:::

## Where Onam fits (that is us)

Onam's AI security finds self-hosted AI on Kubernetes, Ollama included, and checks whether it is exposed. It connects through a read-only ServiceAccount bound to a \`get\`/\`list\`/\`watch\` ClusterRole ([Kubernetes connection guide](/docs/onboarding/kubernetes)). Self-hosted model servers appear in the same AI inventory as your cloud AI services on AWS, Azure and Google Cloud, next to an AI bill of materials built from container-image SBOMs.

- **What Onam checks:** what runs and whether it is reachable. Configuration rules for self-hosted model servers, notebooks and vector databases are switched on.

${ONAM_PRICES} Finding self-hosted AI on Kubernetes needs a cluster connection, which is on paid plans.

:::faq Frequently asked questions
### Does Ollama have authentication?
Not on the local API. Ollama's documentation says the local API at port 11434 "does not require authentication". API keys apply only to Ollama's hosted cloud API at ollama.com. To require a login for a self-hosted server, put an authenticating proxy in front of it.

### Is it safe to set OLLAMA_HOST to 0.0.0.0?
It makes Ollama listen on every network interface, which a container needs so a Kubernetes Service can reach it. The official Docker image already sets \`OLLAMA_HOST=0.0.0.0:11434\`. It is safe only when something else limits who can connect: a ClusterIP Service, an enforced NetworkPolicy and, for wider access, an authenticating proxy.

### How do I check if Ollama port 11434 is exposed?
List Services that target 11434 with \`kubectl get svc -A\`, look for NodePort, LoadBalancer and Ingress entries, then call \`/api/tags\` from a throwaway pod in another namespace. If it returns your model list, it is reachable from there.

### Does a Kubernetes NetworkPolicy secure Ollama?
It limits who can reach Ollama, which is most of the fix. It does not add a login, and it has no effect unless your network plugin enforces NetworkPolicy. Combine it with a ClusterIP Service and test it from a pod you did not allow.

### Can I add an API key to self-hosted Ollama?
Not in Ollama itself. Put a reverse proxy or your Ingress controller's authentication in front, and keep the Ollama Service internal so the proxy cannot be bypassed.

### What can someone do with an exposed Ollama API?
Everything the API offers: list models, see which are loaded, run prompts on your hardware, pull new models onto your storage, create models and delete existing ones.
:::

:::next Read next
### Which other self-hosted AI servers are exposed in your cluster? | /resources/blog/self-hosted-ai-kubernetes-exposure-checklist
vLLM, LiteLLM, Jupyter, MLflow, Qdrant, Milvus, KServe, KubeRay, NIM and Seldon: ports, defaults and the one fix for each.
### Which Kubernetes RBAC settings let an attacker go further? | /resources/blog/kubernetes-rbac-pitfalls
The bindings that turn one compromised pod into the whole cluster.
### How does Onam find AI in your cloud and clusters? | /platform/ai-spm | cta
One AI inventory across cloud AI services and self-hosted Kubernetes.
:::
`,
  },
  {
    slug: "self-hosted-ai-kubernetes-exposure-checklist",
    title: "Self-hosted AI on Kubernetes: which model servers are exposed? A checklist",
    seoTitle: "Self-Hosted AI on Kubernetes: Exposure Checklist",
    category: "AI Security",
    tags: ["ai-security","kubernetes","self-hosted-ai","vllm","litellm","mlflow","qdrant"],
    excerpt: "Ollama, vLLM, LiteLLM, Jupyter, MLflow, Qdrant, Milvus, KServe, KubeRay, NIM and Seldon: default ports, auth out of the box, and the one fix for each.",
    author: "anup-yadav",
    date: "November 28, 2026",
    readTime: "12 min",
    body: `
:::answer
Of the eleven self-hosted AI servers checked here, most ship with authentication off or absent. Ollama's local API has none; Qdrant and Milvus have it but leave it off; MLflow needs a flag; LiteLLM runs open without a master key; vLLM's API key covers only some endpoints. Jupyter is the exception: token on by default. To find exposure, list pods by image, Services by port and type, and the AI custom resources, then call each API from a throwaway pod. Fix with default-deny NetworkPolicy plus each tool's own authentication.
:::

Self-hosted AI on Kubernetes rarely arrives as one project. It is a model server here, a vector database there, a notebook someone started for a demo, and an operator that creates Services you never wrote. Each tool has its own port and its own idea of authentication. This checklist covers eleven of them, with the commands to find each one and the one fix that matters most.

*Every default below comes from the project's own documentation or repository, linked in each section and read on 28 November 2026. Defaults change between versions, so check the version you run. Run the probe commands only against clusters you own or are authorised to test.*

## What an attacker sees (a hypothetical)

A thought experiment, not an incident. Someone gets a shell in one pod of your cluster. Kubernetes pods accept traffic from any other pod unless a NetworkPolicy says otherwise: "By default, a pod is non-isolated for ingress; all inbound connections are allowed" ([Kubernetes docs](https://kubernetes.io/docs/concepts/services-networking/network-policies/)). So they sweep a short list of ports:

- **11434** answers with a list of models (Ollama).
- **6333** answers with a list of collections (Qdrant). Those collections hold embeddings of your documents.
- **4000** answers \`/v1/models\` without a key (LiteLLM with no master key), and every call it forwards spends against your provider API keys.
- **8265** is a Ray dashboard. Ray's own docs say anyone who can reach it "can execute arbitrary code" on the cluster.

No exploit was needed for any of it. Each answer is the documented API doing its job. The rest of this page is how to make sure your cluster gives that person nothing.

## The exposure table

| Tool | Default port | Authentication out of the box | If someone reaches it | The one fix |
| --- | --- | --- | --- | --- |
| Ollama | 11434 | None on the local API; official image listens on 0.0.0.0 | List, run, pull, create and delete models | NetworkPolicy to named clients; authenticating proxy for anything wider |
| vLLM | 8000 | Off until \`--api-key\` or \`VLLM_API_KEY\`; even then it covers only \`/v1\`, \`/v2\`, \`/inference\` and \`/cohere\` | Inference through \`/invocations\`; \`/pause\` and \`/update_weights\` without a key | Reverse proxy that allowlists endpoints, plus the API key |
| LiteLLM proxy | 4000 | Unauthenticated when no master key and no JWT or OAuth2 is set | Spend on your provider keys; admin routes | Set \`LITELLM_MASTER_KEY\` (starts with \`sk-\`) |
| Jupyter Server | 8888 | Token on by default; can be switched off | Run arbitrary code | Never ship an empty token and password |
| MLflow tracking server | 5000 (binds 127.0.0.1) | Off unless started with \`--app-name basic-auth\` | Read and change experiments, runs and models | \`mlflow server --app-name basic-auth\` |
| Qdrant | 6333 HTTP, 6334 gRPC | Off until you set an API key | Read, overwrite or delete collections | \`QDRANT__SERVICE__API_KEY\` |
| Milvus | 19530 (metrics 9091) | \`authorizationEnabled: false\`; root password \`Milvus\` | Read, write and drop collections | Enable authorization and change the root password |
| KServe | Istio ingress gateway | Added through the service mesh | Call models behind the gateway when no policy is in place | Namespace AuthorizationPolicy, JWT on external traffic |
| KubeRay (Ray) | 8265 dashboard, 10001 client, 6379 GCS | Token auth exists from Ray 2.52.0; check it is on | "Execute arbitrary code" on the cluster | \`authOptions: mode: token\` |
| NVIDIA NIM | 8000 in the quickstart | No client API-key setting found; mTLS available | Inference on your GPUs | NetworkPolicy plus mTLS or an auth gateway |
| Seldon Core 2 | \`seldon-mesh\` Service | Delegated to your mesh or gateway | Call any model or pipeline | Mesh authentication; no public LoadBalancer |

The sections below give the source for each row.

## Step 1: Find them

These commands are read-only. Run them with a kubeconfig that can \`get\` and \`list\` across namespaces.

\`\`\`bash
# Pods by image (catches Services with unexpected names or ports)
kubectl get pods -A -o custom-columns='NAMESPACE:.metadata.namespace,POD:.metadata.name,IMAGE:.spec.containers[*].image' | grep -i -E 'ollama|vllm|litellm|jupyter|notebook|mlflow|qdrant|milvus|nvcr.io/nim|rayproject|seldon|kserve'

# Services by the default ports in the table
kubectl get svc -A -o custom-columns='NAMESPACE:.metadata.namespace,NAME:.metadata.name,TYPE:.spec.type,PORT:.spec.ports[*].port,TARGET:.spec.ports[*].targetPort' | grep -E 'NAMESPACE|11434|8000|4000|8888|5000|6333|6334|19530|8265|10001'

# Anything reachable from outside the cluster
kubectl get svc -A | grep -E 'LoadBalancer|NodePort'
kubectl get ingress -A

# Operator-managed AI (an empty result means that operator is not installed)
for r in inferenceservices.serving.kserve.io rayclusters.ray.io nimservices.apps.nvidia.com models.mlops.seldon.io; do kubectl get "$r" -A 2>/dev/null; done

# Namespaces with no NetworkPolicy at all
for ns in $(kubectl get ns -o jsonpath='{.items[*].metadata.name}'); do [ -z "$(kubectl get networkpolicy -n "$ns" -o name)" ] && echo "no policy: $ns"; done
\`\`\`

Ports 8000 and 5000 are common, so expect some matches that are not AI. The image list tells you which ones are.

## Step 2: Test them from a pod you did not allow

Start a throwaway pod in another namespace and call each API without credentials. Replace each host with a Service name and namespace from step 1.

\`\`\`bash
kubectl run ai-probe -n default --rm -it --restart=Never --image=curlimages/curl -- sh

# inside the pod:
curl -s -m 5 http://ollama.ai:11434/api/tags
curl -s -m 5 http://vllm.ai:8000/v1/models
curl -s -m 5 http://litellm.ai:4000/v1/models
curl -s -m 5 http://jupyter.ai:8888/api/contents
curl -s -m 5 'http://mlflow.ai:5000/api/2.0/mlflow/experiments/search?max_results=5'
curl -s -m 5 http://qdrant.ai:6333/collections
curl -s -m 5 -X POST http://milvus.ai:19530/v2/vectordb/collections/list -H 'Content-Type: application/json' -d '{}'
curl -s -m 5 http://nim.ai:8000/v1/models
\`\`\`

Data coming back without a key is the finding. A 401 or 403 means authentication is on. A timeout means the network blocked you, which is what you want from a pod that has no business there. For Ray, port-forward the head Service and run \`ray job list --address http://localhost:8265\`; with token authentication on, Ray's KubeRay guide shows a \`401 Unauthorized\` for a client without the token. For KServe and Seldon, check the mesh policies in the sections below.

## Tool by tool: the default, the risk, the one fix

### Ollama
Ollama "binds 127.0.0.1 port 11434 by default" ([FAQ](https://docs.ollama.com/faq)), but the official image sets \`OLLAMA_HOST=0.0.0.0:11434\` ([Dockerfile](https://github.com/ollama/ollama/blob/main/Dockerfile)), and "the local API at \`http://localhost:11434\` does not require authentication" ([docs](https://docs.ollama.com/api/authentication)). Anyone who reaches it can list, run, pull, create and delete models. **Fix:** ClusterIP, default-deny plus an allow rule for named clients, and an authenticating proxy for anything wider. Full walkthrough: [how to secure Ollama on Kubernetes](/resources/blog/secure-ollama-on-kubernetes).

### vLLM
The server starts at port 8000, and \`--api-key\` or \`VLLM_API_KEY\` turns on key checking ([quickstart](https://docs.vllm.ai/en/latest/getting_started/quickstart/)). vLLM's security guide says the key applies "only for endpoints under the \`/v1\`, \`/v2\`, \`/inference\`, and \`/cohere\` path prefixes". Endpoints such as \`/invocations\` (the same inference as \`/v1\`), \`/pause\`, \`/abort_requests\` and \`/update_weights\` need no key even when one is set ([vLLM security](https://docs.vllm.ai/en/latest/usage/security/)). **Fix:** set the key, and deploy behind "a reverse proxy (such as nginx, Envoy, or a Kubernetes Gateway)" that allowlists only the endpoints your users need, as vLLM's guide recommends. Never set \`VLLM_SERVER_DEV_MODE=1\` in production.

### LiteLLM proxy
The proxy listens on port 4000, and the master key "is the proxy admin credential: it authenticates admin API calls and is the Admin UI login password"; it "must start with sk-" ([production guide](https://docs.litellm.ai/docs/proxy/prod)). If \`UI_PASSWORD\` is unset, "the master key itself is accepted as the password" for the Admin UI at \`/ui\` ([Admin UI docs](https://docs.litellm.ai/docs/proxy/ui)). With no master key and no JWT or OAuth2 configured, LiteLLM's own source describes the proxy as "unauthenticated by configuration" ([user_api_key_auth.py](https://github.com/BerriAI/litellm/blob/main/litellm/proxy/auth/user_api_key_auth.py)). **Fix:** set \`LITELLM_MASTER_KEY\` from a Kubernetes Secret, give applications virtual keys rather than the master key, and keep \`/ui\` off public ingress.

### Jupyter Server
"Since access to the Jupyter Server means access to running arbitrary code", token authentication "is **on by default**". It can be switched off by setting \`c.ServerApp.token = ""\` and \`c.ServerApp.password = ""\`, which the docs mark "NOT RECOMMENDED" unless another layer handles access ([Jupyter Server security](https://jupyter-server.readthedocs.io/en/latest/operators/security.html)). It listens on 8888 ([public server guide](https://jupyter-server.readthedocs.io/en/latest/operators/public-server.html)). **Fix:** search your manifests and images for an empty token or password and remove it.

### MLflow tracking server
\`mlflow server\` serves the UI and REST API "at http://127.0.0.1:5000" ([tracking server docs](https://mlflow.org/docs/latest/self-hosting/architecture/tracking-server/)). To accept connections from other pods you set \`--host 0.0.0.0\`, and MLflow's docs then say to configure \`--allowed-hosts\` and \`--cors-allowed-origins\`. Authentication is opt-in: "To enable MLflow authentication, launch the MLflow UI with the following command: \`mlflow server --app-name basic-auth\`" ([basic auth docs](https://mlflow.org/docs/latest/self-hosting/security/basic-http-auth/)). Without it, anyone who reaches the server can use the REST API to read and change experiments, runs and registered models. **Fix:** start with \`--app-name basic-auth\` and set \`--allowed-hosts\` to your real hostnames. If your probe gets a Host-header rejection, that is MLflow's DNS-rebinding guard ([network protection](https://mlflow.org/docs/latest/self-hosting/security/network/)), not authentication.

### Qdrant
Qdrant uses 6333 for HTTP and 6334 for gRPC ([installation](https://qdrant.tech/documentation/installation/)). Its security guide is blunt: "By default, all self-deployed Qdrant instances are not secure. They are open to all network interfaces and do not have any kind of authentication configured" ([Qdrant security](https://qdrant.tech/documentation/security/)). Anyone who reaches it can read, overwrite or delete your collections, and the embeddings in them. **Fix:** set \`QDRANT__SERVICE__API_KEY\` from a Secret, give query-only services \`QDRANT__SERVICE__READ_ONLY_API_KEY\`, and turn on TLS: Qdrant's own config comments warn that sending an API key over an unencrypted channel is insecure.

### Milvus
The default config has \`authorizationEnabled: false\` and \`defaultRootPassword: Milvus\`, and the proxy listens on 19530 ([milvus.yaml](https://github.com/milvus-io/milvus/blob/master/configs/milvus.yaml)). The metrics port, 9091 by default, has its own admin authentication setting, also off. **Fix:** set \`common.security.authorizationEnabled: true\` (in Helm values through \`extraConfigFiles\`), then change the root password. The docs note that "By default, the root user is created with the password Milvus" ([Milvus authentication](https://milvus.io/docs/authenticate.md)).

### KServe
Traffic from outside the mesh "need[s] to use an Istio ingress gateway as a port-of-entry to InferenceServices". KServe's guide secures them with strict mTLS (\`PeerAuthentication\` in \`STRICT\` mode), an \`AuthorizationPolicy\` that allows only the same namespace, and JWT for external traffic ([KServe service mesh guide](https://kserve.github.io/website/docs/admin-guide/serverless/servicemesh)). In this setup authentication is something you add with mesh policies, so its absence is easy to miss. **Fix:** check with \`kubectl get peerauthentication,authorizationpolicy -A\` that every namespace running InferenceServices has both.

### KubeRay (Ray)
Ray's security page says: "If you expose these services (Ray dashboard, Ray Jobs, Ray Client), anybody who can access the associated ports can execute arbitrary code on your Ray Cluster" ([Ray security](https://docs.ray.io/en/latest/ray-security/index.html)). The [KubeRay sample RayCluster](https://github.com/ray-project/kuberay/blob/master/ray-operator/config/samples/ray-cluster.auth.yaml) declares ports 6379 (GCS), 8265 (dashboard) and 10001 (client). Token authentication exists from Ray 2.52.0. Ray's docs say 2.59 turns it on by default for local clusters and 2.61 extends that to all clusters; on 28 November 2026 the latest release on PyPI was 2.60.1, so check your version ([token authentication](https://docs.ray.io/en/latest/ray-security/token-auth.html)). **Fix:** with KubeRay v1.6.0 or newer, add \`authOptions: {mode: token}\` to the RayCluster spec; the operator creates the Secret and sets \`RAY_AUTH_MODE\` and \`RAY_AUTH_TOKEN\` ([KubeRay token auth](https://docs.ray.io/en/latest/cluster/kubernetes/user-guides/kuberay-auth.html)). Ray also says token auth does not encrypt traffic, so never publish 8265 on a LoadBalancer.

### NVIDIA NIM
The NIM for LLMs quickstart publishes port 8000, and its \`curl\` examples to \`/v1/models\` and \`/v1/chat/completions\` send no Authorization header ([NIM quickstart](https://docs.nvidia.com/nim/large-language-models/2.1.5/get-started/quickstart.html)). \`NGC_API_KEY\` is for downloading models from NGC, not for clients. We did not find a client API-key setting on the configuration page; the closest control is \`NIM_SSL_MODE=MTLS\` with a CA file "for client verification" ([NIM configuration](https://docs.nvidia.com/nim/large-language-models/latest/configuration.html)). **Fix:** treat NIM like Ollama: ClusterIP, a NetworkPolicy to named clients, and mTLS or an authenticating gateway for anything wider.

### Seldon Core 2
Seldon creates "a single \`Service\` called \`seldon-mesh\`" that may be "exposed via a load balancer" ([Seldon inference docs](https://docs.seldon.ai/seldon-core-2/user-guide/inference/inference)). Authentication comes from your environment: Seldon's docs point to service mesh controls or cloud gateways, with an Istio JWT example ([Seldon securing endpoints](https://docs.seldon.ai/seldon-core-2/models/securing-endpoints)). **Fix:** run \`kubectl get svc seldon-mesh -n seldon-mesh\`. If its type is LoadBalancer, it needs mesh authentication in front, or should be internal.

## Step 3: The fix that covers all eleven

Each tool's own authentication is the inner lock. The outer lock is the same for all of them: deny inbound traffic by default in every AI namespace, then allow named clients on named ports. Kubernetes sets the label \`kubernetes.io/metadata.name\` on every namespace, so you can allow one by name.

\`\`\`yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny-ingress
  namespace: ai
spec:
  podSelector: {}
  policyTypes:
  - Ingress
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-app-to-ai
  namespace: ai
spec:
  podSelector:
    matchLabels:
      tier: ai-server
  policyTypes:
  - Ingress
  ingress:
  - from:
    - namespaceSelector:
        matchLabels:
          kubernetes.io/metadata.name: chat-app
    ports:
    - protocol: TCP
      port: 11434
    - protocol: TCP
      port: 6333
\`\`\`

Then re-run step 2 from the \`default\` namespace. Every \`curl\` should time out. One caution from the Kubernetes docs: "Creating a NetworkPolicy resource without a controller that implements it will have no effect." The probe is how you know yours is enforced.

:::card Self-hosted AI on Kubernetes: the checklist
Inventory: Pods found by image, Services by port, and KServe, KubeRay, NIM and Seldon resources listed
Edge: No AI server on a NodePort, LoadBalancer or unauthenticated Ingress
Network: Default-deny ingress in every AI namespace, with named allow rules
Ollama and NIM: No built-in client key, so network rules plus a proxy or mTLS
vLLM: API key set, and a proxy allowlisting endpoints outside /v1
LiteLLM: LITELLM_MASTER_KEY set from a Secret; /ui not public
Jupyter: No empty token or password anywhere
MLflow: Started with --app-name basic-auth
Qdrant and Milvus: API key or authorization on; Milvus root password changed
Ray: Token authentication on; dashboard 8265 never public
Proof: The probe pod times out from a namespace you did not allow
:::

## Where Onam fits (that is us)

Onam's AI security finds self-hosted AI on Kubernetes and checks it for exposure without authentication. It recognises model servers, notebooks and vector databases, such as Ollama, Jupyter and Qdrant. It connects through a read-only ServiceAccount bound to a \`get\`/\`list\`/\`watch\` ClusterRole ([Kubernetes connection guide](/docs/onboarding/kubernetes)). What it finds sits in one AI inventory next to cloud AI services on AWS, Azure and Google Cloud, with an AI bill of materials built from container-image SBOMs. Prompt-text detection is not available yet; its setting is off by default.

- **The honest limit:** Configuration rules for self-hosted model servers, notebooks and vector databases are switched on, but this post does not say which per-tool settings in the checklist above (master keys, tokens, Milvus authorization) they cover, so check those by hand.

${ONAM_PRICES} Finding self-hosted AI on Kubernetes needs a cluster connection, which is on paid plans.

:::faq Frequently asked questions
### How do I discover self-hosted LLMs running in Kubernetes?
List pods by container image (\`ollama\`, \`vllm\`, \`litellm\`, \`nvcr.io/nim\` and so on), list Services by the default ports, and list the KServe, KubeRay, NIM and Seldon custom resources. Images catch servers that run on non-default ports or under unexpected names.

### Is the vLLM API exposed without authentication?
By default, yes: key checking starts only when you set \`--api-key\` or \`VLLM_API_KEY\`. Even then, vLLM's docs say the key protects only \`/v1\`, \`/v2\`, \`/inference\` and \`/cohere\`. Endpoints such as \`/invocations\` run inference without a key, so put a reverse proxy in front that allowlists endpoints.

### How do I secure a LiteLLM proxy?
Set \`LITELLM_MASTER_KEY\` (it must start with \`sk-\`), store it in a Secret, give applications virtual keys, and keep the \`/ui\` Admin UI off public ingress. With no master key and no JWT or OAuth2, LiteLLM runs unauthenticated.

### Does Qdrant have authentication by default?
No. Qdrant's docs say self-deployed instances "are open to all network interfaces and do not have any kind of authentication configured". Set \`QDRANT__SERVICE__API_KEY\`, use a read-only key for query services, and turn on TLS.

### Is an exposed MLflow server a risk?
Yes. Authentication is off unless the server starts with \`--app-name basic-auth\`, so anyone who reaches it can use the REST API to read and change experiments, runs and registered models. Turn on basic auth and keep the Service internal.

### Is the Ray dashboard safe to expose?
No. Ray's documentation says anyone who can reach the dashboard, Jobs or Client ports "can execute arbitrary code on your Ray Cluster". Turn on token authentication and keep port 8265 internal, reached by port-forward.
:::

:::next Read next
### How do I lock down Ollama step by step? | /resources/blog/secure-ollama-on-kubernetes
The full Ollama walkthrough: find it, probe it, and the NetworkPolicy that closes it.
### Which Kubernetes RBAC settings let an attacker go further? | /resources/blog/kubernetes-rbac-pitfalls
The bindings that turn one compromised pod into the whole cluster.
### How does Onam find AI in your cloud and clusters? | /platform/ai-spm | cta
One AI inventory across cloud AI services and self-hosted Kubernetes.
:::
`,
  },
  {
    slug: "bedrock-guardrails-vs-azure-content-filters-vs-model-armor",
    title: "Bedrock Guardrails vs Azure AI content filters vs Google Model Armor: 2026 comparison",
    seoTitle: "Bedrock Guardrails vs Azure Content Filters vs Model Armor",
    category: "AI Security",
    tags: ["ai-security", "guardrails", "aws", "azure", "google-cloud"],
    excerpt: "Three AI guardrails compared from each provider's docs: what they filter, where they attach, price, logs, and CLI commands to prove every model has one.",
    author: "anup-yadav",
    date: "November 28, 2026",
    readTime: "14 min",
    body: `
> **Monday, 08:50, a hypothetical but familiar scene.** The CISO stops at your desk with one question: "Is every AI model we run behind a guardrail?" You run models on AWS, Azure and Google Cloud. Each cloud has its own safety service, and each one means something different by "attached". This page puts the three side by side and gives you the commands to answer the question before lunch.

:::answer
Amazon Bedrock Guardrails, Azure AI content filters (now called guardrails in Microsoft Foundry) and Google Model Armor all screen prompts and responses for harmful content, prompt attacks and sensitive data. They differ most in where they attach. Azure puts a default content filter on every model deployment, except embedding and audio models. Bedrock and Model Armor apply only when a request names them or when you switch on central enforcement: account or organization enforcement on AWS, floor settings on Google Cloud. To prove coverage, check every deployment, agent and project with the CLI commands below.
:::

*We read each provider's own documentation and pricing pages on 28 November 2026 and link every claim to its source. Onam sells a cloud security platform; it shows whether a guardrail is in place but does not enforce one, and our section is labelled. Features marked preview were in preview on that date.*

## The three-way comparison

| | Amazon Bedrock Guardrails | Azure AI content filters (Foundry guardrails) | Google Model Armor |
| --- | --- | --- | --- |
| **What it filters** | Content filters (hate, insults, sexual, violence, misconduct, prompt attack), denied topics, word filters, sensitive information filters (PII, custom regex), contextual grounding checks, Automated Reasoning checks | Hate, sexual, violence and self-harm at four severity levels; Prompt Shields for user prompt attacks and indirect attacks; protected material (text and code); groundedness (preview); PII (preview); task adherence for agents | Responsible AI categories (hate speech, harassment, sexually explicit, dangerous), prompt injection and jailbreak, Sensitive Data Protection, malicious URLs, CSAM |
| **Default state** | Applies only when a request, agent or enforcement setting names a guardrail | A default policy is on every deployment: medium threshold for the four harm categories; jailbreak shield and protected material on; indirect attack detection off | Screens only through a template on a request, a project floor setting, an integration or a direct API call |
| **Where it attaches** | Per inference request, on an agent, on a knowledge base query, on a flow node, or account and organization enforcement | To a model deployment, as a named guardrail (RAI policy); Foundry Agent Service agents can carry their own (preview) | Per request on Gemini \`generateContent\`, project floor settings, Apigee, Agent Gateway, Service Extensions, Gemini Enterprise, or direct API |
| **Central enforcement** | IAM condition key \`bedrock:GuardrailIdentifier\`; account-level enforcement; AWS Organizations Amazon Bedrock policies | The default policy on each deployment; turning filters off on completions needs Microsoft's approval | Floor settings at organization and folder level (template conformance) and project level (inline enforcement) |
| **On a hit** | Blocks or masks, and returns the message you configured | Error on the prompt, or \`finish_reason\` set to \`content_filter\`; annotate-only mode exists | Inspect only (log), or inspect and block |
| **Published price** | Content filters and denied topics $0.15 per 1,000 text units; sensitive information and grounding $0.10; word filters and regex free | No separate line for built-in filters on the pages we read | Standalone: free up to 2 million tokens a month, then $0.10 per million |
| **Logging** | CloudWatch namespace \`AWS/Bedrock/Guardrails\`; CloudTrail | Annotations in the API response; Azure Monitor metrics and diagnostic settings | Cloud Logging, which you must turn on |

Sources for each row are in the sections below.

## What each one filters, from the provider's own pages

**Amazon Bedrock Guardrails.** AWS lists six safeguards: content filters for "Hate, Insults, Sexual, Violence, Misconduct and Prompt Attack", denied topics, word filters, sensitive information filters (including custom regex), contextual grounding checks, and Automated Reasoning checks ([AWS: Bedrock Guardrails](https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails.html)). A guardrail "can be used directly with FMs during the inference API invocation by specifying the guardrail ID and the version", or through the \`ApplyGuardrail\` API "without invoking the foundation models" (same page).

**Azure AI content filters.** Microsoft's filter system uses classifiers for four categories (hate, sexual, violence and self-harm) at four severity levels, plus optional models for jailbreak risk and known text and code ([Microsoft Learn: content filtering](https://learn.microsoft.com/en-us/azure/foundry-classic/foundry-models/concepts/content-filter)). The default "is set to filter at the medium severity threshold for all four content harms categories for both prompts and completions". Prompt Shields for jailbreaks and protected material are on by default, indirect attack detection is off, and groundedness and PII are listed as preview ([Microsoft Learn: configure content filters](https://learn.microsoft.com/en-us/azure/foundry-classic/openai/how-to/content-filters)). Filtering "doesn't apply to prompts and completions processed by the Embedding models or the audio models such as Whisper".

**Google Model Armor.** Google lists responsible AI filters (hate speech, harassment, sexually explicit, dangerous content), prompt injection and jailbreak detection, Sensitive Data Protection, malicious URL detection and CSAM detection ([Google Cloud: Model Armor overview](https://docs.cloud.google.com/model-armor/overview)). Two limits are worth knowing: Model Armor "inspects each prompt and response independently as a single-turn request", and it "doesn't decode or inspect encoded content, such as prompts encoded in Base64".

## Price and logs

- **Bedrock.** You pay per safeguard you turn on: $0.15 per 1,000 text units for content filters and for denied topics, $0.10 for sensitive information filters and for contextual grounding, $0.17 per 1,000 text units for each Automated Reasoning policy, and nothing for word filters and regex. A text unit holds up to 1,000 characters ([AWS: Bedrock pricing](https://aws.amazon.com/bedrock/pricing/)). Enforced guardrails are billed the same way. Runtime metrics, including how often a guardrail intervened, are in the CloudWatch namespace \`AWS/Bedrock/Guardrails\` ([AWS: guardrail metrics](https://docs.aws.amazon.com/bedrock/latest/userguide/monitoring-guardrails-cw-metrics.html)).
- **Azure.** We did not find a separate price for the built-in filters on the [Azure OpenAI pricing page](https://azure.microsoft.com/en-us/pricing/details/cognitive-services/openai-service/). The standalone Azure AI Content Safety service bills per 1,000 text records ([Azure: Content Safety pricing](https://azure.microsoft.com/en-us/pricing/details/cognitive-services/content-safety/)). Filter results come back in the API response. Platform metrics are collected automatically, but resource logs are only kept once you create a diagnostic setting ([Microsoft Learn: monitor Azure OpenAI](https://learn.microsoft.com/en-us/azure/foundry-classic/openai/how-to/monitor-openai)).
- **Model Armor.** Standalone use is free up to 2 million tokens a month, then $0.10 per million. Security Command Center Enterprise subscriptions include 3 billion tokens a month ([Google Cloud: Security Command Center pricing](https://cloud.google.com/security-command-center/pricing)). In "Inspect only" mode, results exist only in Cloud Logging, so turn logging on first ([Google Cloud: Model Armor overview](https://docs.cloud.google.com/model-armor/overview)).

## Where the guardrail attaches decides your coverage

This is the part that answers the CISO's question, and it is where the three services differ most.

- **Azure attaches to the deployment.** Each model deployment has a guardrail (in the API, an RAI policy, stored in \`raiPolicyName\`). Microsoft says that "by default, models are assigned the Microsoft.DefaultV2 guardrail" ([Microsoft Learn: guardrails overview](https://learn.microsoft.com/en-us/azure/foundry/guardrails/guardrails-overview)). In Foundry Agent Service, agent guardrails are in preview. An agent with its own guardrail "fully overrides the model's guardrail", and an agent without one inherits its model deployment's. Microsoft also notes that the guardrail system "currently applies only to agents developed in the Foundry Agent Service". A request can also override the deployment's filter with an \`x-policy-id\` header ([Microsoft Learn: configure content filters](https://learn.microsoft.com/en-us/azure/foundry-classic/openai/how-to/content-filters)).
- **Bedrock attaches to the request, unless you enforce it.** Inference requests name a guardrail in the header or the \`guardrailConfig\` field, agents carry a \`guardrailConfiguration\`, and knowledge base queries pass one in each \`RetrieveAndGenerate\` request ([AWS: use cases for guardrails](https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-use.html)). To make it mandatory, you have three options. An IAM policy with the \`bedrock:GuardrailIdentifier\` condition key can deny inference calls that do not include your guardrail ([AWS: enforce specific guardrails](https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-permissions-id.html)). Account-level enforcement applies a guardrail to "all Amazon Bedrock model invocations" from that account. Organization-level enforcement uses AWS Organizations Amazon Bedrock policies. Both have to be set up in every Region, and the Automated Reasoning policy "is unsupported for guardrail enforcements" ([AWS: guardrails enforcements](https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-enforcements.html)).
- **Model Armor attaches to a request or a project.** On Google's AI platform, you can pass a template in each \`generateContent\` call, or use floor settings to apply protection "to all generateContent API calls to Gemini models" in a project ([Google Cloud: Model Armor and Agent Platform](https://docs.cloud.google.com/model-armor/model-armor-vertex-integration)). Google renamed Vertex AI to Gemini Enterprise Agent Platform ([Google Cloud: name changes](https://docs.cloud.google.com/gemini-enterprise-agent-platform/vertex-ai-name-changes)). The integration has a gap that matters for audits: the platform "skips the Model Armor sanitization step and continues processing the request" if Model Armor is unavailable in the region, unreachable, or returns an error. Floor settings can also cover Google Cloud MCP servers, which is in preview ([Google Cloud: floor settings](https://docs.cloud.google.com/model-armor/configure-floor-settings)).

## Which to use when

- **Your models run on one cloud's managed AI service.** Use that cloud's own guardrail. It plugs into the service's request path, and you configure it in the same console.
- **You need the same policy in front of models on several clouds.** Two services can screen text without being in the model's request path. Bedrock's \`ApplyGuardrail\` API evaluates text "without invoking the foundation models". Google describes Model Armor for AI "in Google Cloud or other cloud providers". Either one means a call from your code or gateway, so coverage depends on every app making that call.
- **You want a guardrail nobody can skip.** On AWS, use account or organization enforcement. On Google Cloud, use project floor settings with inline enforcement, but remember the fail-open cases above. On Azure, every deployment already has a filter, so audit for weakened custom policies, not for missing ones.
- **You are testing new filters on live traffic.** Model Armor has an "Inspect only" mode that logs without blocking. Azure has "Annotate only". Both let you measure false positives before you block.
- **You are protecting agents and their tool calls.** Azure has tool call and tool response checks in preview for Foundry Agent Service agents. Google's floor settings for MCP servers are in preview. On AWS, check that each Bedrock agent has a \`guardrailConfiguration\`.

## Check that a guardrail is attached to every model and agent

Run these read-only commands with a viewer role. Repeat them for every Region, subscription and project you use. Guardrails are regional on AWS, and Model Armor templates are regional on Google Cloud.

### AWS: guardrails, enforcement and agents

\`\`\`
REGION=us-east-1
# Guardrails that exist (lists the DRAFT version of each)
aws bedrock list-guardrails --region $REGION \\
  --query "guardrails[].{id:id,name:name,status:status}" --output table

# Account-level enforcement: is one guardrail applied to every invocation?
aws bedrock list-enforced-guardrails-configuration --region $REGION \\
  --query "guardrailsConfig[].{guardrail:guardrailId,version:guardrailVersion,owner:owner}" --output table

# Agents with no guardrail show an empty guardrail column
aws bedrock-agent list-agents --region $REGION \\
  --query "agentSummaries[].{agent:agentName,guardrail:guardrailConfiguration.guardrailIdentifier}" --output table

# Organization-level enforcement in effect for one account
aws organizations describe-effective-policy --policy-type BEDROCK_POLICY --target-id <account-id>
\`\`\`

AWS CLI reference: [list-guardrails](https://docs.aws.amazon.com/cli/latest/reference/bedrock/list-guardrails.html), [list-enforced-guardrails-configuration](https://docs.aws.amazon.com/cli/latest/reference/bedrock/list-enforced-guardrails-configuration.html), [list-agents](https://docs.aws.amazon.com/cli/latest/reference/bedrock-agent/list-agents.html), [describe-effective-policy](https://docs.aws.amazon.com/cli/latest/reference/organizations/describe-effective-policy.html). If the enforcement list is empty and no organization policy applies, a guardrail only runs when application code asks for it. A list of guardrails that exist does not prove any request uses them.

### Azure: the guardrail on every deployment

\`\`\`
# Azure OpenAI and Foundry (AIServices) accounts in the subscription
az cognitiveservices account list \\
  --query "[?kind=='OpenAI' || kind=='AIServices'].{name:name,rg:resourceGroup,kind:kind}" -o table

# The guardrail (RAI policy) on each deployment
az cognitiveservices account deployment list -g <resource-group> -n <account> \\
  --query "[].{deployment:name,model:properties.model.name,guardrail:properties.raiPolicyName}" -o table

# The custom policies on the account, and what each is based on
az rest --method get --url "https://management.azure.com/subscriptions/<sub-id>/resourceGroups/<resource-group>/providers/Microsoft.CognitiveServices/accounts/<account>/raiPolicies?api-version=2024-10-01"
\`\`\`

References: [az cognitiveservices account](https://learn.microsoft.com/en-us/cli/azure/cognitiveservices/account), [az cognitiveservices account deployment](https://learn.microsoft.com/en-us/cli/azure/cognitiveservices/account/deployment), the deployment's [\`raiPolicyName\` property](https://learn.microsoft.com/en-us/rest/api/aiservices/accountmanagement/deployments/list?view=rest-aiservices-accountmanagement-2024-10-01) and the [RAI policies list API](https://learn.microsoft.com/en-us/rest/api/aiservices/accountmanagement/rai-policies/list?view=rest-aiservices-accountmanagement-2024-10-01). On Azure the useful question is less "is there a filter?" and more "which one?". Open every custom policy and check its thresholds and whether any filter is set to annotate only. For agents, look at each agent's guardrail assignment in the Foundry portal; an agent without one inherits its model deployment's.

### Google Cloud: floor settings and templates

\`\`\`
# Project floor setting: look for enableFloorSettingEnforcement,
# integratedServices (AI_PLATFORM) and aiPlatformFloorSetting
gcloud model-armor floorsettings describe \\
  --full-uri="projects/<project-id>/locations/global/floorSetting"

# Same check at folder and organization level
gcloud model-armor floorsettings describe \\
  --full-uri="organizations/<org-id>/locations/global/floorSetting"

# Templates are regional: point gcloud at the regional endpoint first
gcloud config set api_endpoint_overrides/modelarmor "https://modelarmor.us-central1.rep.googleapis.com/"
gcloud model-armor templates list --location=us-central1
\`\`\`

References: [gcloud model-armor](https://docs.cloud.google.com/sdk/gcloud/reference/model-armor), [floor settings](https://docs.cloud.google.com/model-armor/configure-floor-settings), [templates list](https://docs.cloud.google.com/sdk/gcloud/reference/model-armor/templates/list). Inline enforcement on the AI platform is set only at the project level; organization and folder floor settings govern template conformance. A template that exists does not show that any call passes it. To see whether screening happened, look for Model Armor entries in Cloud Logging (service \`modelarmor.googleapis.com\`), which you have to turn on first.

## A ten-minute checklist

- Every Bedrock Region you use has account or organization enforcement, or an IAM deny on calls without \`bedrock:GuardrailIdentifier\`.
- Every Bedrock agent shows a guardrail in \`list-agents\`.
- No enforced Bedrock guardrail includes an Automated Reasoning policy.
- Every Azure deployment's \`raiPolicyName\` is a policy you have reviewed, and no custom policy sets completions to annotate only without a reason on record.
- Foundry agents that call tools have a guardrail with tool call and tool response checks, if you have opted into the preview.
- Every Google Cloud project that calls Gemini has a floor setting with \`AI_PLATFORM\` in \`integratedServices\`, and Cloud Logging is on for Model Armor.
- You have an alert for the fail-open cases: Model Armor unavailable or erroring in a region.
- Embedding and audio models are on your list as unfiltered on Azure.

## Where Onam fits (that is us)

Onam's AI security builds one AI inventory of managed AI on AWS (SageMaker and Bedrock knowledge bases), Azure (Azure AI services including Azure OpenAI, and Azure Machine Learning) and Google Cloud (Vertex AI). Onam shows whether a provider guardrail is in place: Amazon Bedrock Guardrails, Azure content filters and Google Model Armor. For Amazon Bedrock knowledge bases, it shows which S3 buckets they read from. Onam treats AI agents as identities and raises findings for AI agents with admin or wide write access. The Compliance tab lists the AI frameworks; only some AI controls are mapped to automated checks today, and the rest you attest. Prompt-text detection is not available yet; its setting is off by default.

- **The honest limit:** Onam shows whether a guardrail is in place, but it does not enforce a guardrail or block a prompt or a response. Enforcement stays with the three services above.

${ONAM_PRICES}

:::faq Frequently asked questions
### Is Azure OpenAI content filtering on by default?
Yes. Microsoft's documentation says models deployed in Foundry get default safety settings, filtering the four harm categories at a medium threshold for prompts and completions. Jailbreak detection and protected material detection are on by default, and indirect attack detection is off. Embedding and audio models such as Whisper are not filtered.

### Do Bedrock Guardrails apply automatically to every model?
Not by default. A guardrail applies when a request, agent, knowledge base query or flow node names it. To apply one to every model invocation, set up account-level enforcement or AWS Organizations Amazon Bedrock policies in each Region, or deny inference calls without your guardrail using the \`bedrock:GuardrailIdentifier\` IAM condition key.

### How much does Google Model Armor cost?
Google's Security Command Center pricing page says standalone Model Armor is free up to 2 million tokens a month, then $0.10 per million tokens. Security Command Center Enterprise subscriptions include 3 billion tokens a month. Model Armor counts four characters as one token, excluding white space.

### Can Model Armor protect models outside Google Cloud?
Google describes Model Armor for AI deployed "in Google Cloud or other cloud providers". Outside the built-in integrations, your application or gateway calls the Model Armor API to screen each prompt and response.

### How do I check which content filter an Azure OpenAI deployment uses?
Run \`az cognitiveservices account deployment list\` for the account and read \`properties.raiPolicyName\` on each deployment. Then list the account's RAI policies through the management API to see how each custom policy is configured.

### Does a guardrail stop prompt injection completely?
No provider claims that. Each one offers detection with a confidence or severity threshold. Google documents that Model Armor checks each prompt on its own, without conversation history, and does not decode encoded content such as Base64. Treat guardrails as one layer, alongside least-privilege identities for the model and its tools.
:::

## Corrections

Every provider statement above comes from that provider's own documentation or pricing page, read on 28 November 2026. Preview features and prices change often, so check the linked page before you rely on a detail. If anything here is wrong or out of date, email hello@onamsecurity.com and we will correct it.

:::next Read next
### How do I list every AI model we run across three clouds? | /resources/blog/ai-inventory-aws-azure-google-cloud
CLI commands for Bedrock, SageMaker, Azure OpenAI, Azure Machine Learning and Vertex AI, and how to merge them into one table.
### Which AI apps can read our mail and files? | /resources/blog/find-ai-apps-google-workspace-microsoft-365
Find the AI apps connected to Google Workspace and Microsoft 365, and the scopes worth a second look.
### See AI security in the product | /platform/ai-spm | cta
One AI inventory across AWS, Azure and Google Cloud. Guardrail checks show whether a provider guardrail is in place.
:::
`,
  },
  {
    slug: "ai-inventory-aws-azure-google-cloud",
    title: "How to build one AI inventory across AWS, Azure and Google Cloud",
    seoTitle: "Build One AI Inventory Across AWS, Azure and Google Cloud",
    category: "AI Security",
    tags: ["ai-security", "ai-inventory", "aws", "azure", "google-cloud"],
    excerpt: "Copy-paste CLI commands to list Bedrock, SageMaker, Azure OpenAI, Azure ML and Vertex AI models, endpoints and agents, then merge them into one table.",
    author: "anup-yadav",
    date: "November 28, 2026",
    readTime: "11 min",
    body: `
> **Monday, 09:15, a hypothetical question with a familiar shape.** "How many AI models do we run, who owns them, and what can they reach?" Nobody has the number. AI comes into each cloud through at least three doors: hosted models you call by API, endpoints you deploy yourself, and agents that run with their own identity. This page gives you the commands to list all three on AWS, Azure and Google Cloud, and a single table to merge them into.

:::answer
To build one AI inventory across AWS, Azure and Google Cloud, list three kinds of resource in each cloud. First, hosted models your accounts call: Bedrock model IDs from CloudTrail, Azure OpenAI and Foundry deployments, and Gemini calls on Google's AI platform. Second, endpoints you run: SageMaker endpoints, Azure Machine Learning online endpoints and Vertex AI endpoints. Third, agents: Bedrock agents, AgentCore runtimes and Agent Engine (reasoning engines). Then normalise them into one table with five fields: owner, data reached, guardrail attached, run-as identity and public exposure.
:::

*We checked every command and field below against the provider's own CLI and API reference on 28 November 2026, and link each one. Google now calls Vertex AI "Gemini Enterprise Agent Platform"; the \`gcloud ai\` commands and API names are unchanged. Onam sells a platform that builds this inventory; our section is labelled.*

## The three doors, per cloud

| Door | AWS | Azure | Google Cloud |
| --- | --- | --- | --- |
| **Hosted models you call** | Bedrock foundation models, custom and imported models, provisioned throughput, inference profiles | Azure OpenAI and Foundry (AIServices) accounts and their model deployments | Gemini and partner models called by API, Model Garden endpoints |
| **Endpoints you run** | SageMaker endpoints and their models | Azure Machine Learning online endpoints | Vertex AI endpoints and models |
| **Agents** | Bedrock agents, AgentCore runtimes | Foundry Agent Service agents | Agent Engine (now Agent Runtime) reasoning engines |
| **Notebooks** | SageMaker notebook instances and domains | Azure Machine Learning workspaces | Vertex AI Workbench instances |

Google's renames are listed on its [name changes page](https://docs.cloud.google.com/gemini-enterprise-agent-platform/vertex-ai-name-changes): for example, Vertex AI Agent Engine became "Agent Runtime on Gemini Enterprise Agent Platform".

## AWS: Bedrock, SageMaker and AgentCore

Hosted foundation models are not resources in your account, so a resource list will not show which ones you use. CloudTrail will. AWS logs Bedrock \`InvokeModel\`, \`InvokeModelWithResponseStream\`, \`Converse\` and \`ConverseStream\` as management events ([AWS: Bedrock and CloudTrail](https://docs.aws.amazon.com/bedrock/latest/userguide/logging-using-cloudtrail.html)), and \`lookup-events\` searches management events from the last 90 days ([AWS CLI: lookup-events](https://docs.aws.amazon.com/cli/latest/reference/cloudtrail/lookup-events.html)).

\`\`\`
REGION=us-east-1

# Which models were called in the last 90 days, and how often
# (repeat with Converse, InvokeModelWithResponseStream, ConverseStream)
aws cloudtrail lookup-events --region $REGION \\
  --lookup-attributes AttributeKey=EventName,AttributeValue=InvokeModel \\
  --max-items 1000 --query "Events[].CloudTrailEvent" --output json \\
  | jq -r '.[] | fromjson | .requestParameters.modelId' | sort | uniq -c | sort -rn

# Models you own or pay for capacity on
aws bedrock list-custom-models --region $REGION
aws bedrock list-imported-models --region $REGION
aws bedrock list-provisioned-model-throughputs --region $REGION
aws bedrock list-inference-profiles --type-equals APPLICATION --region $REGION

# Agents, with the guardrail each one carries
aws bedrock-agent list-agents --region $REGION \\
  --query "agentSummaries[].{agent:agentName,id:agentId,guardrail:guardrailConfiguration.guardrailIdentifier}" --output table
aws bedrock-agent get-agent --agent-id <agent-id> --region $REGION \\
  --query "agent.{role:agentResourceRoleArn,model:foundationModel}"
aws bedrock-agent list-knowledge-bases --region $REGION

# AgentCore runtimes: run-as role and network mode (PUBLIC or VPC)
aws bedrock-agentcore-control list-agent-runtimes --region $REGION
aws bedrock-agentcore-control get-agent-runtime --agent-runtime-id <runtime-id> --region $REGION \\
  --query "{role:roleArn,network:networkConfiguration.networkMode}"

# SageMaker endpoints, then the model and execution role behind each
aws sagemaker list-endpoints --region $REGION --query "Endpoints[].EndpointName"
aws sagemaker describe-endpoint --endpoint-name <endpoint-name> --region $REGION \\
  --query "EndpointConfigName"
aws sagemaker describe-endpoint-config --endpoint-config-name <config-name> --region $REGION \\
  --query "ProductionVariants[].ModelName"
aws sagemaker describe-model --model-name <model-name> --region $REGION \\
  --query "{role:ExecutionRoleArn,vpc:VpcConfig}"
aws sagemaker list-notebook-instances --region $REGION
\`\`\`

Check the \`modelId\` path against one raw event before you trust the count. Command references: [bedrock](https://docs.aws.amazon.com/cli/latest/reference/bedrock/index.html) (including [list-inference-profiles](https://docs.aws.amazon.com/cli/latest/reference/bedrock/list-inference-profiles.html), where \`APPLICATION\` means a profile "created by a user"), [bedrock-agent](https://docs.aws.amazon.com/cli/latest/reference/bedrock-agent/index.html) and [get-agent](https://docs.aws.amazon.com/cli/latest/reference/bedrock-agent/get-agent.html), [bedrock-agentcore-control](https://docs.aws.amazon.com/cli/latest/reference/bedrock-agentcore-control/index.html) and [get-agent-runtime](https://docs.aws.amazon.com/cli/latest/reference/bedrock-agentcore-control/get-agent-runtime.html), [sagemaker](https://docs.aws.amazon.com/cli/latest/reference/sagemaker/index.html) and [describe-model](https://docs.aws.amazon.com/cli/latest/reference/sagemaker/describe-model.html). Bedrock agent invocations (\`InvokeAgent\`) are data events, so they appear in CloudTrail only if you log data events for agent aliases.

## Azure: Azure OpenAI, Foundry and Azure Machine Learning

Microsoft now calls Azure AI services "Foundry Tools", and the multi-service Foundry resource has the kind \`AIServices\` ([Microsoft Learn: Foundry resource](https://learn.microsoft.com/en-us/azure/ai-services/multi-service-resource)). A standalone Azure OpenAI resource has the kind \`OpenAI\` ([Microsoft Learn: create a resource](https://learn.microsoft.com/en-us/azure/foundry-classic/openai/how-to/create-resource?pivots=cli)).

\`\`\`
# Every AI account across the subscriptions you can read, with exposure and identity
az graph query --first 1000 -q "resources
| where type =~ 'microsoft.cognitiveservices/accounts'
| project name, kind, resourceGroup, subscriptionId, location,
  publicNetworkAccess=properties.publicNetworkAccess,
  disableLocalAuth=properties.disableLocalAuth,
  identity=identity.type, owner=tags.owner"

# Model deployments in one account, with the guardrail (RAI policy) on each
az cognitiveservices account deployment list -g <resource-group> -n <account> \\
  --query "[].{deployment:name,model:properties.model.name,version:properties.model.version,guardrail:properties.raiPolicyName}" -o table

# Azure Machine Learning workspaces, then online endpoints in each
az ml workspace list --query "[].{name:name,rg:resource_group}" -o table
az ml online-endpoint list --resource-group <resource-group> --workspace-name <workspace> -o table
az ml online-endpoint show --name <endpoint> --resource-group <resource-group> --workspace-name <workspace> \\
  --query "{auth:auth_mode,public:public_network_access,identity:identity.type}"
\`\`\`

References: [az graph query](https://learn.microsoft.com/en-us/cli/azure/graph) (part of the resource-graph extension, which installs on first use), the account properties [\`publicNetworkAccess\` and \`disableLocalAuth\`](https://learn.microsoft.com/en-us/rest/api/aiservices/accountmanagement/accounts/get?view=rest-aiservices-accountmanagement-2024-10-01), [az cognitiveservices account deployment](https://learn.microsoft.com/en-us/cli/azure/cognitiveservices/account/deployment), [az ml workspace](https://learn.microsoft.com/en-us/cli/azure/ml/workspace), [az ml online-endpoint](https://learn.microsoft.com/en-us/cli/azure/ml/online-endpoint), and the online endpoint fields [\`auth_mode\`, \`identity\` and \`public_network_access\`](https://learn.microsoft.com/en-us/azure/machine-learning/reference-yaml-endpoint-online). The \`tags.owner\` column assumes you tag owners that way; use your own tag name.

## Google Cloud: endpoints, models, agents and notebooks

The \`gcloud ai\` commands are regional, so loop over the regions you use.

\`\`\`
PROJECT=<project-id>
for REGION in us-central1 europe-west4; do
  echo "== $REGION"
  # Endpoints, the model behind each deployment, and the service account it runs as
  gcloud ai endpoints list --project=$PROJECT --region=$REGION --format=json \\
    | jq -r '.[] | [.displayName, (.deployedModels // [] | map(.model + " as " + (.serviceAccount // "default")) | join("; ")), (.network // "no VPC peering")] | @tsv'
  # Models uploaded to the registry
  gcloud ai models list --project=$PROJECT --region=$REGION
  # Agent Engine (Agent Runtime) reasoning engines
  curl -s -H "Authorization: Bearer $(gcloud auth print-access-token)" \\
    "https://$REGION-aiplatform.googleapis.com/v1/projects/$PROJECT/locations/$REGION/reasoningEngines"
  # Workbench notebook instances
  gcloud workbench instances list --project=$PROJECT --location=$REGION-a
done
\`\`\`

References: [gcloud ai](https://docs.cloud.google.com/sdk/gcloud/reference/ai), [endpoints list](https://docs.cloud.google.com/sdk/gcloud/reference/ai/endpoints/list), [models list](https://docs.cloud.google.com/sdk/gcloud/reference/ai/models/list), the [Endpoint resource](https://docs.cloud.google.com/vertex-ai/docs/reference/rest/v1/projects.locations.endpoints) (the \`serviceAccount\` a deployed model "runs as", plus \`network\`, \`privateServiceConnectConfig\` and \`labels\`), the [reasoningEngines list method](https://docs.cloud.google.com/vertex-ai/docs/reference/rest/v1/projects.locations.reasoningEngines/list), and [workbench instances list](https://docs.cloud.google.com/sdk/gcloud/reference/workbench/instances/list). Google's own example passes a zone (\`us-central1-a\`) as the Workbench location, so change the \`-a\` suffix to the zones you use.

Two details matter here. If a deployed model has no \`serviceAccount\`, Google says the container "runs as a service account that doesn't have access to the resource project". For reasoning engines without their own identity, Google warns that the default service agent "is shared across all Reasoning Engines in the project" ([Google Cloud: ReasoningEngine resource](https://docs.cloud.google.com/vertex-ai/docs/reference/rest/v1/projects.locations.reasoningEngines)). So a permission granted for one agent can be used by every other agent in the project.

Calls to Google's hosted models go to a publisher model path (\`.../publishers/google/models/...\`), as Google's \`generateContent\` example shows ([Google Cloud: Model Armor and Agent Platform](https://docs.cloud.google.com/model-armor/model-armor-vertex-integration)). They are not an endpoint in your project, so the endpoint list will not show them. Pair the list with your usage or billing data to find projects that call hosted models.

## Normalise it into one table

Merge the output into one row per AI resource. These columns let you answer the CISO's follow-up questions without going back to the CLI.

| Column | Why it matters | AWS source | Azure source | Google Cloud source |
| --- | --- | --- | --- | --- |
| **cloud, account, region** | Where to act | CLI profile and Region | \`subscriptionId\`, \`location\` | project, region |
| **kind** | Model API, endpoint, agent or notebook | Command you ran | \`kind\`, resource type | Command you ran |
| **model** | What is actually answering | \`modelId\`, \`foundationModel\`, \`ModelName\` | \`properties.model.name\` | \`deployedModels[].model\` |
| **owner** | Who answers for it | Resource tags (\`list-tags-for-resource\`, \`list-tags\`) | \`tags\` | \`labels\` |
| **identity** | What it can do if misused | \`agentResourceRoleArn\`, \`roleArn\`, \`ExecutionRoleArn\` | \`identity.type\` | \`serviceAccount\` |
| **data reached** | What a prompt could pull out | Knowledge bases, and what the role can read | What the managed identity can read | What the service account can read |
| **guardrail** | Whether harmful prompts are screened | \`guardrailConfiguration\`, account enforcement | \`raiPolicyName\` | Model Armor floor setting for the project |
| **exposure** | Who can reach it | \`networkMode\`, \`VpcConfig\` | \`publicNetworkAccess\`, \`public_network_access\` | \`network\`, \`privateServiceConnectConfig\` |

A CSV header that works in any spreadsheet:

\`\`\`
cloud,account,region,kind,name,model,owner,identity,data_reached,guardrail,exposure,last_seen
\`\`\`

## The five fields that matter most, and why

1. **Owner.** An AI resource without an owner is the one nobody patches, rotates or retires. Tags are the cheapest fix: make an owner tag mandatory at creation.
2. **Data reached.** A model is only as sensitive as what it can read. Follow the run-as identity to the stores it can read, and list each Bedrock knowledge base's data source.
3. **Guardrail attached.** Bedrock agents carry a \`guardrailConfiguration\`, and Azure deployments carry a \`raiPolicyName\`. On Google Cloud, check the project's Model Armor floor setting. Our [guardrail comparison](/resources/blog/bedrock-guardrails-vs-azure-content-filters-vs-model-armor) has the commands for all three.
4. **Identity it runs as.** Agents act on your behalf. An agent role with admin or wide write access turns a prompt injection into a change in your account. Check every \`roleArn\`, managed identity and service account the same way you check human admins.
5. **Public exposure.** An endpoint with public network access and key-based auth can be called by anyone with the key. Azure's \`disableLocalAuth\` and AgentCore's \`networkMode\` tell you which you have.

## Checklist before you call it done

- Every Region, subscription and project is in the loop, including sandboxes.
- CloudTrail model counts cover all four Bedrock inference event names.
- Every row has an owner, or "unknown, needs triage".
- Every agent row has its run-as identity and a note on what that identity can write.
- Every row has a guardrail value, even if the value is "none".
- Rows with public exposure and key auth are flagged for review.
- The inventory has a date and a plan to refresh it. A one-off list is out of date within weeks.

## Where Onam fits (that is us)

Onam builds this inventory for you and keeps it current. It covers managed AI on AWS (SageMaker and Bedrock knowledge bases), Azure (Azure AI services including Azure OpenAI, and Azure Machine Learning) and Google Cloud (Vertex AI) in one AI inventory. It links Amazon Bedrock knowledge bases to the S3 buckets they read from. Onam shows whether a provider guardrail is in place: Amazon Bedrock Guardrails, Azure content filters and Google Model Armor. Onam treats AI agents as identities and raises findings for AI agents with admin or wide write access. AI apps found in connected Google Workspace tenants, such as Claude, appear in the same inventory (being verified). Prompt-text detection is not available yet; its setting is off by default.

- **The honest limit:** Onam's AI security does not cover AI services on OCI, Alibaba Cloud or IBM Cloud. If you run AI there, those rows still come from your own scripts.

${ONAM_PRICES}

:::faq Frequently asked questions
### How do I list all Bedrock models used in my AWS account?
Foundation models are not resources in your account, so use CloudTrail. Bedrock logs \`InvokeModel\`, \`InvokeModelWithResponseStream\`, \`Converse\` and \`ConverseStream\` as management events. Run \`aws cloudtrail lookup-events\` for each event name in each Region and count the \`modelId\` values. Lookup covers the last 90 days. Add \`list-custom-models\`, \`list-imported-models\` and \`list-provisioned-model-throughputs\` for models you own.

### How do I list all Azure OpenAI deployments across subscriptions?
Use Azure Resource Graph (\`az graph query\`) to find every account where the kind is \`OpenAI\` or \`AIServices\`, then run \`az cognitiveservices account deployment list\` for each account. The deployment output includes the model name, version and \`raiPolicyName\`.

### How do I list Vertex AI endpoints in every region?
\`gcloud ai endpoints list\` is regional, so loop over regions with \`--region\`. Google now calls Vertex AI endpoints "Gemini Enterprise Agent Platform Endpoints", but the command is the same.

### Do AI agents need their own identity?
Each platform runs agents under an identity: a Bedrock agent resource role, an AgentCore runtime role, an Azure managed identity or a Google service account. Google warns that reasoning engines without their own identity share one default service agent across the project. Give each agent its own identity with the least access it needs.

### What fields should an AI inventory include?
At minimum: cloud, account, region, kind, model, owner, run-as identity, data reached, guardrail attached and public exposure, plus the date you last saw the resource.

### Is a spreadsheet enough for an AI inventory?
For a first pass, yes. The weakness is freshness: new deployments and agents appear every week, so either schedule the scripts or use a tool that reads the cloud APIs continuously.
:::

## Corrections

Every command and field above was checked against the provider's own reference pages on 28 November 2026. CLIs change, and Google's product names changed recently, so check the linked page if a command fails. If anything here is wrong, email hello@onamsecurity.com and we will correct it.

:::next Read next
### Is every model behind a guardrail? | /resources/blog/bedrock-guardrails-vs-azure-content-filters-vs-model-armor
Bedrock Guardrails, Azure content filters and Model Armor compared, with the commands to check each one is attached.
### Which AI apps can read our mail and files? | /resources/blog/find-ai-apps-google-workspace-microsoft-365
Find the AI apps connected to Google Workspace and Microsoft 365.
### See the AI inventory in the product | /platform/ai-spm/inventory | cta
Managed AI on AWS, Azure and Google Cloud in one list, with Bedrock knowledge-base links to S3 buckets.
:::
`,
  },
  {
    slug: "find-ai-apps-google-workspace-microsoft-365",
    title: "How to find the AI apps connected to Google Workspace and Microsoft 365",
    seoTitle: "Find AI Apps Connected to Google Workspace and Microsoft 365",
    category: "AI Security",
    tags: ["ai-security", "saas", "oauth", "google-workspace", "microsoft-365"],
    excerpt: "Admin console and API steps to list every OAuth app and its scopes in Google Workspace and Microsoft 365, spot the AI apps, and decide what to revoke.",
    author: "anup-yadav",
    date: "November 28, 2026",
    readTime: "11 min",
    body: `
> **Monday, 08:40, a hypothetical but common start to the week.** The CISO asks: "Is anyone feeding our mail into an AI note-taker?" Nobody bought one. But any user could have clicked "Allow" on an AI assistant, a meeting bot or a chat app connector, and that click gave the app a standing token to their mail, files or calendar. Both admin consoles can show you every one of those grants. Here is where to look, what to run, and which scopes deserve a second look.

:::answer
To find the AI apps connected to Google Workspace, open the Admin console at Security, then Access and data control, then API controls, then Manage Third-Party App Access. Open Accessed apps, then filter and download the list with its scopes. To find them in Microsoft 365, open the Microsoft Entra admin center at Enterprise apps, then All applications, and check each app's Permissions tab. Or export every delegated grant with Microsoft Graph PowerShell. Search the names for AI terms, then review apps that hold mail, file or transcript scopes, especially grants made for the whole organization.
:::

*We checked every console path, API and scope below against Google's and Microsoft's own documentation on 28 November 2026, and link each one. App names such as ChatGPT, Claude, Copilot or "note-taker" are search terms, not findings about those products. Onam sells a platform that lists AI apps found in connected Google Workspace tenants (being verified); our section is labelled.*

## Why AI apps arrive without a purchase order

Both suites let users grant apps access to their own data through OAuth consent. In Microsoft Entra ID, "by default, all users are allowed to consent to applications for permissions that don't require administrator consent". Microsoft's example is that a user can let an app read their mailbox ([Microsoft Learn: user consent](https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/configure-user-consent)). Microsoft's permissions reference shows that the delegated versions of \`Mail.Read\`, \`Files.Read.All\` and \`Calendars.Read\` need no admin consent ([Microsoft Graph permissions reference](https://learn.microsoft.com/en-us/graph/permissions-reference)). Google Workspace lets admins mark apps Trusted, Limited, Specific Google data or Blocked, and decide what happens to apps nobody has configured yet ([Google Workspace Admin Help: control which apps access data](https://knowledge.workspace.google.com/admin/apps/control-which-apps-access-google-workspace-data)).

So the inventory you need is not a list of purchases. It is a list of grants.

## Google Workspace: console steps

1. In the Google Admin console, go to **Security > Access and data control > API controls**. You need the Service Settings administrator privilege.
2. Click **Manage Third-Party App Access**. In **Accessed apps**, click **View list**. For each app, Google shows the number of users and the "Requested services", meaning the Google APIs (OAuth scopes) the app uses, such as Gmail, Calendar or Drive.
3. Click **Add a filter > Requested services** to show only apps that touch Gmail or Drive.
4. Click **Download list**. For accessed apps, the CSV adds verification status, organizational unit and the API scopes for each service.
5. Open any app to see its access setting and the exact OAuth scopes it requests.

All five steps are from Google's [app access control article](https://knowledge.workspace.google.com/admin/apps/control-which-apps-access-google-workspace-data). Two caveats from the same page: details "typically appear 24–48 hours after authorization", and OAuth scopes "aren't shown for Google-owned apps".

**Who authorized what, and when.** Go to **Reporting > Audit and investigation > OAuth log events**. The log records each time a third-party app is authorized, with the app name, client ID, scopes and user ([Google Workspace Admin Help: OAuth log events](https://knowledge.workspace.google.com/admin/reports/oauth-log-events)). By default it shows the last 7 days, so widen the date range.

**AI agents that use Google's MCP tools or CLI.** Google now has a separate control for these. External agents that connect through Google Workspace MCP tools or the Google Workspace CLI "sign in using OAuth 2.0 client IDs", so you trust, limit or block them in the same API controls. Under **Agents > Settings**, you can require user approval for agent actions such as external sharing. Agent actions are then recorded in audit logs with "By an agent", "Agent ID" and "User approved" attributes ([Google Workspace Admin Help: control which apps access data](https://knowledge.workspace.google.com/admin/apps/control-which-apps-access-google-workspace-data)).

## Google Workspace: the API route

For a scripted, per-user view, use the Admin SDK. Both calls need an admin token with the right scope.

\`\`\`
# Tokens one user has granted: clientId, displayText, scopes, nativeApp
GET https://admin.googleapis.com/admin/directory/v1/users/{userKey}/tokens

# Every authorization event in the domain, with app name and scopes
GET https://admin.googleapis.com/admin/reports/v1/activity/users/all/applications/token?eventName=authorize
\`\`\`

References: [Directory API tokens.list](https://developers.google.com/workspace/admin/directory/reference/rest/v1/tokens/list) (requires the \`admin.directory.user.security\` scope), the [Token resource](https://developers.google.com/workspace/admin/directory/reference/rest/v1/tokens) (\`clientId\`, \`scopes\`, \`displayText\`, \`anonymous\`, \`nativeApp\`), and [OAuth token audit events](https://developers.google.com/workspace/admin/reports/v1/appendix/activity/token) (\`authorize\`, \`revoke\` and \`activity\` events). The Directory API also has \`tokens.delete\` to revoke one user's grant to one app.

## Microsoft 365: console steps

1. Sign in to the Microsoft Entra admin center as at least a Cloud Application Administrator.
2. Go to **Entra ID > Enterprise apps > All applications** and select an app.
3. Select **Permissions**. The **Admin consent** tab shows permissions granted for the whole organization. The **User consent** tab shows grants made by individual users or groups.
4. Select a permission to see its details. You can revoke admin-consented permissions here. User-consented permissions can only be revoked with Microsoft Graph or PowerShell.

Source: [Microsoft Learn: review permissions granted to enterprise applications](https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/manage-application-permissions). Checking apps one by one does not scale, so export everything instead.

## Microsoft 365: export every grant with Graph PowerShell

\`\`\`
Connect-MgGraph -Scopes "Application.Read.All","Directory.Read.All"

# Every delegated grant in the tenant, with the app's display name
$grants = Get-MgOauth2PermissionGrant -All
$grants | ForEach-Object {
  $sp = Get-MgServicePrincipal -ServicePrincipalId $_.ClientId
  [pscustomobject]@{
    App         = $sp.DisplayName
    AppId       = $sp.AppId
    ConsentType = $_.ConsentType     # AllPrincipals = whole organization
    PrincipalId = $_.PrincipalId     # the user, for per-user grants
    Scope       = $_.Scope
  }
} | Export-Csv grants.csv -NoTypeInformation

# Application permissions (no signed-in user) for one app
Get-MgServicePrincipalAppRoleAssignment -ServicePrincipalId <service-principal-id> -All
\`\`\`

Listing grants is read-only: Microsoft names \`Directory.Read.All\` as the least-privileged permission, and Global Reader as one of the roles that can run it ([Microsoft Graph: list oauth2PermissionGrants](https://learn.microsoft.com/en-us/graph/api/oauth2permissiongrant-list?view=graph-rest-1.0)). \`Get-MgOauth2PermissionGrant\`, \`Get-MgServicePrincipal\` and \`Get-MgServicePrincipalAppRoleAssignment\` are the cmdlets Microsoft uses in its own review script. The Graph equivalents are \`GET /servicePrincipals/{id}/oauth2PermissionGrants\` and \`GET /servicePrincipals/{id}/appRoleAssignments\` ([Microsoft Learn: review permissions](https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/manage-application-permissions)). The tenant-wide list is \`GET /oauth2PermissionGrants\`, and each grant has \`clientId\`, \`consentType\`, \`principalId\`, \`resourceId\` and a space-separated \`scope\` ([Microsoft Graph: list oauth2PermissionGrants](https://learn.microsoft.com/en-us/graph/api/oauth2permissiongrant-list?view=graph-rest-1.0)). Microsoft's guide to [illicit consent grants](https://learn.microsoft.com/en-us/defender-office-365/detect-and-remediate-illicit-consent-grants) also points to "Consent to application" entries in the Purview audit log, so you can see when each grant was made.

**AI agents in the Microsoft 365 admin center.** If you license Microsoft Agent 365, its agent registry "lists the agents in your organization", from Microsoft, partners and your own teams. It shows each agent's owner, how much it is used and its risk signals ([Microsoft Learn: Agent 365 overview](https://learn.microsoft.com/en-us/microsoft-agent-365/overview)). It is licensed per user, so the Entra and Graph steps above remain the baseline that works in every tenant.

## How to spot the AI apps in the list

| Signal | Google Workspace | Microsoft 365 | Why it matters |
| --- | --- | --- | --- |
| **Name or publisher** | App name in Accessed apps | \`DisplayName\` and publisher on the service principal | Search for terms like ChatGPT, Claude, Copilot, Gemini, GPT, assistant, AI, note-taker, notetaker, transcript and meeting |
| **Data scopes** | Gmail, Drive or Chat in Requested services | \`Mail.*\`, \`Files.*\`, \`Sites.*\`, \`Calendars.*\`, \`OnlineMeetingTranscript.*\` in \`Scope\` | Assistants and meeting bots need mail, files, calendars or transcripts to work |
| **Breadth** | User count on the app | \`ConsentType\` of \`AllPrincipals\` | One grant for the whole organization reaches everyone's data |
| **Verification** | Verification status column | Publisher verification on the app | Unverified apps deserve a closer read |
| **Standing access** | Token still present for the user | \`offline_access\` in the scope | The app keeps access while the user is away |

Microsoft describes \`offline_access\` as letting the app "see and update the data you gave it access to, even when users are not currently using the app" ([Microsoft Graph permissions reference](https://learn.microsoft.com/en-us/graph/permissions-reference)). Name matching is a starting point, not a verdict. A tool built on a language model may not say so in its name, so the scope columns matter more than the names.

## Which scopes deserve a second look

**Google's own high-risk list.** Google publishes the scopes it treats as high-risk for Gmail, Drive and Docs, and Chat, and lets you restrict them ([Google Workspace Admin Help](https://knowledge.workspace.google.com/admin/apps/control-which-apps-access-google-workspace-data)). The ones an AI assistant or note-taker is most likely to ask for:

| Scope | Service |
| --- | --- |
| \`https://mail.google.com/\` | Gmail, full access |
| \`https://www.googleapis.com/auth/gmail.readonly\` | Gmail, read |
| \`https://www.googleapis.com/auth/gmail.send\` | Gmail, send |
| \`https://www.googleapis.com/auth/drive\` | Drive, full access |
| \`https://www.googleapis.com/auth/drive.readonly\` | Drive, read |
| \`https://www.googleapis.com/auth/drive.meet.readonly\` | Drive, Meet files |
| \`https://www.googleapis.com/auth/documents.readonly\` | Docs, read |
| \`https://www.googleapis.com/auth/chat.messages.readonly\` | Chat, read |

**Microsoft Graph permissions that read content.** Descriptions are from [Microsoft's permissions reference](https://learn.microsoft.com/en-us/graph/permissions-reference):

| Permission | Delegated (on behalf of a user) | Application (no user) |
| --- | --- | --- |
| \`Mail.Read\` | "Allows the app to read the signed-in user's mailbox"; no admin consent needed | "read mail in all mailboxes" |
| \`Files.Read.All\` | "read all files the signed-in user can access"; no admin consent needed | "read all files in all site collections" |
| \`Calendars.Read\` | "read events in user calendars"; no admin consent needed | "read events of all calendars" |
| \`OnlineMeetingTranscript.Read.All\` | "read all transcripts of online meetings"; admin consent required | "read all transcripts of all online meetings" |
| \`Mail.Send\` | "send mail as users in the organization" | "send mail as any user" |

Microsoft's own advice for reviewing grants: look for \`AllPrincipals\` consent, where "every non-Microsoft application with this permission should be reviewed carefully", and for permissions with Read, Write or All in the name ([Microsoft Learn: illicit consent grants](https://learn.microsoft.com/en-us/defender-office-365/detect-and-remediate-illicit-consent-grants)).

## What to do with what you find

:::steps Triage in five moves
### 1. Sort by reach
Put organization-wide grants (\`AllPrincipals\`, or apps with many users) and application permissions first. Then sort by scope: send and full-access scopes before read-only ones.
### 2. Find an owner
For each AI app, find the team that uses it and the business reason. An app nobody claims goes to the top of the revoke list.
### 3. Decide: approve, narrow or remove
In Google Workspace, mark approved apps **Trusted** or **Specific Google data**, which limits them to the scopes you choose, and **Block** the rest. In Microsoft Entra, revoke admin consent in the portal, and remove user grants with \`Remove-MgOauth2PermissionGrant\` (Microsoft's documented route for user consent).
### 4. Stop the next one
In Entra, Microsoft recommends allowing user consent "only for applications that have been published by a verified publisher". The built-in policy \`microsoft-user-default-low\` allows user consent only for apps from verified publishers and only for permissions you classify as low impact. In Google Workspace, restrict Gmail and Drive access and choose a setting for unconfigured apps.
### 5. Watch the logs
Review new OAuth authorizations each week: the Google OAuth log events and the Microsoft Purview "Consent to application" audit entries.
:::

Microsoft also documents [Defender for Cloud Apps](https://learn.microsoft.com/en-us/defender-office-365/detect-and-remediate-illicit-consent-grants) tools to detect, investigate and remediate OAuth apps, if you already license it.

## Where Onam fits (that is us)

Onam's AI security lists AI apps found in connected Google Workspace tenants, for example Microsoft Copilot and Claude (being verified), in the same AI inventory as managed AI on AWS (SageMaker and Bedrock knowledge bases), Azure (Azure AI services including Azure OpenAI, and Azure Machine Learning) and Google Cloud (Vertex AI). That inventory also links Amazon Bedrock knowledge bases to the S3 buckets they read from. Onam shows whether a provider guardrail is in place: Amazon Bedrock Guardrails, Azure content filters and Google Model Armor. Onam treats AI agents as identities and raises findings for AI agents with admin or wide write access. Prompt-text detection is not available yet; its setting is off by default.

- **The honest limit:** Onam finds AI apps only in the SaaS platforms it connects to. SaaS posture covers 9 platforms: Microsoft 365, SharePoint, Google Workspace, GitHub, GitLab, Bitbucket Cloud, Snowflake, Dynamics 365 and Okta. An AI app connected to another platform, such as Slack or Salesforce, will not appear.

${ONAM_PRICES}

:::faq Frequently asked questions
### How do I see which third-party apps have access to Google Workspace?
In the Google Admin console, go to Security, then Access and data control, then API controls, then Manage Third-Party App Access, and open Accessed apps. Each app shows its user count and requested services. Download list exports the scopes to CSV. You need the Service Settings administrator privilege.

### How do I find which apps users have consented to in Microsoft 365?
In the Microsoft Entra admin center, go to Enterprise apps, then All applications, then pick an app and open Permissions. The User consent tab shows per-user grants. For the whole tenant at once, run \`Get-MgOauth2PermissionGrant -All\` in Microsoft Graph PowerShell, or call \`GET /oauth2PermissionGrants\`.

### Can users connect ChatGPT or Claude to their work email without admin approval?
It depends on your settings. By default, Microsoft Entra lets users consent to permissions that don't need admin consent, and the delegated \`Mail.Read\` permission is one of them. In Google Workspace it depends on your API controls: if you restrict Gmail, only apps you mark Trusted or Specific Google data can access it.

### Which OAuth scopes are high-risk in Google Workspace?
Google publishes the list for Gmail (for example \`https://mail.google.com/\`, \`gmail.readonly\`, \`gmail.send\`), Drive and Docs (for example \`drive\`, \`drive.readonly\`, \`documents\`), and Chat (for example \`chat.messages\`). Admins can restrict access to these scopes.

### How do I revoke an app's access to Microsoft 365 data?
Revoke admin-consented permissions on the app's Permissions page in the Entra admin center. Remove user-consented grants with \`Remove-MgOauth2PermissionGrant\` or \`DELETE /oAuth2PermissionGrants/{id}\`, and remove application permissions with the app role assignment cmdlets.

### Are AI meeting note-takers a security risk?
They are as risky as the scopes they hold. A note-taker that can read calendars and meeting transcripts for the whole organization sees much more than one that only joins meetings it is invited to. Check the scopes and the consent type, not the product name.
:::

## Corrections

Every console path, API and scope above comes from Google's or Microsoft's own documentation, read on 28 November 2026. Admin consoles change often, so check the linked page if a menu has moved. If anything here is wrong, email hello@onamsecurity.com and we will correct it.

:::next Read next
### How do I list every AI model we run across three clouds? | /resources/blog/ai-inventory-aws-azure-google-cloud
CLI commands for Bedrock, SageMaker, Azure OpenAI, Azure Machine Learning and Vertex AI, merged into one table.
### Is every model behind a guardrail? | /resources/blog/bedrock-guardrails-vs-azure-content-filters-vs-model-armor
Bedrock Guardrails, Azure content filters and Model Armor compared.
### See AI in SaaS in the product | /platform/ai-spm/ai-in-saas | cta
AI apps found in connected Google Workspace tenants (being verified), listed in the same AI inventory as your cloud AI.
:::
`,
  },
  {
    slug: "find-mcp-sdks-in-your-sbom",
    title: "How to find MCP servers and SDKs in your SBOM (and why it matters)",
    seoTitle: "Find MCP Servers and SDKs in Your SBOM: Names and Commands",
    category: "AI Security",
    tags: ["ai-security","mcp","sbom","ai-bom","supply-chain"],
    excerpt: "The official MCP SDK package names for ten languages, jq and grep commands to find them in CycloneDX or SPDX SBOMs, and what to record for every hit.",
    author: "anup-yadav",
    date: "November 28, 2026",
    readTime: "9 min",
    body: `
:::answer
To find Model Context Protocol (MCP) code in your software, search your SBOMs for the official MCP SDK packages: \`@modelcontextprotocol/*\` on npm, \`mcp\` on PyPI, \`io.modelcontextprotocol*\` on Maven Central, \`ModelContextProtocol*\` on NuGet, \`github.com/modelcontextprotocol/go-sdk\` in Go, \`rmcp\` on crates.io, \`mcp\` on RubyGems, \`mcp/*\` on Packagist and \`modelcontextprotocol/swift-sdk\` in Swift. Every hit is a server or a client. For each one, record where it runs, which tools it exposes and which credentials it holds.
:::

*Package names were checked on 28 November 2026 against the [official SDK list](https://modelcontextprotocol.io/docs/sdk), each SDK's GitHub repository and its package registry. Onam sells a security platform that builds an AI bill of materials from container-image SBOMs, and says so in its own labelled section below.*

## The Monday question

Someone in the security review asks: *"Which of our services run an MCP server, and what can it touch?"* Nobody in the room knows. A developer added an MCP server so an AI assistant could query the ticket system, another team wrapped an internal API in one, and a data team is testing a client inside a notebook image.

You do not need a new tool to start answering. If you already make SBOMs for your repositories and container images, the answer is mostly in there. MCP servers and clients are built with SDKs, and SDKs are dependencies.

## Why an MCP SDK deserves its own line in the inventory

MCP lets an AI application call **tools** that a server exposes. The project describes every official SDK the same way: they create "MCP servers that expose tools, resources, and prompts" and "MCP clients that can connect to any MCP server" ([MCP SDKs](https://modelcontextprotocol.io/docs/sdk)). A tool is code that runs with the server's permissions. So an MCP server is a new way in to whatever its credentials can reach, and a language model decides when to call it.

The project's own [security best practices](https://modelcontextprotocol.io/docs/tutorials/security/security_best_practices) name the risks you should check against:

- **Token passthrough.** The guidance calls it "an anti-pattern" and says "MCP servers MUST NOT accept any tokens that were not explicitly issued for the MCP server."
- **Broad scopes.** It warns about tokens "carrying broad scopes (\`files:*\`, \`db:*\`, \`admin:*\`)" and lists "using wildcard or omnibus scopes" as a common mistake.
- **Local servers.** Servers that run on a user's machine "may have direct access to the user's system and may be accessible to other processes running on the user's machine."

The SDK version matters too. The TypeScript SDK's v1 line (\`@modelcontextprotocol/sdk\`) "continues to receive bug fixes and security updates for at least six months after the v2 release (2026-07-27)" ([TypeScript SDK README](https://github.com/modelcontextprotocol/typescript-sdk)). A v1 hit is a dated upgrade to plan, not an emergency.

## The official MCP SDKs and their package names

The MCP project lists ten official SDKs, in three tiers ([MCP SDKs](https://modelcontextprotocol.io/docs/sdk)). These are the names you will see in an SBOM:

| Language | Package names to search for | Registry | Package URL (purl) prefix | Tier |
| --- | --- | --- | --- | --- |
| TypeScript | \`@modelcontextprotocol/server\`, \`@modelcontextprotocol/client\` (v2); \`@modelcontextprotocol/sdk\` (v1) | [npm](https://www.npmjs.com/package/@modelcontextprotocol/server) | \`pkg:npm/%40modelcontextprotocol/\` | 1 |
| Python | \`mcp\` | [PyPI](https://pypi.org/project/mcp/) | \`pkg:pypi/mcp\` | 1 |
| C# | \`ModelContextProtocol\`, \`ModelContextProtocol.Core\`, \`ModelContextProtocol.AspNetCore\` | [NuGet](https://www.nuget.org/packages/ModelContextProtocol) | \`pkg:nuget/ModelContextProtocol\` | 1 |
| Go | \`github.com/modelcontextprotocol/go-sdk\` | [Go packages](https://pkg.go.dev/github.com/modelcontextprotocol/go-sdk) | \`pkg:golang/github.com/modelcontextprotocol/go-sdk\` | 1 |
| Rust | \`rmcp\`, \`rmcp-macros\` | [crates.io](https://crates.io/crates/rmcp) | \`pkg:cargo/rmcp\` | 1 |
| Ruby | \`mcp\` | [RubyGems](https://rubygems.org/gems/mcp) | \`pkg:gem/mcp\` | 1 |
| Java | \`io.modelcontextprotocol.sdk:mcp\` (also \`mcp-core\` and the Spring modules) | [Maven Central](https://central.sonatype.com/artifact/io.modelcontextprotocol.sdk/mcp) | \`pkg:maven/io.modelcontextprotocol.sdk/\` | 2 |
| Swift | \`github.com/modelcontextprotocol/swift-sdk\` | [Swift Package Manager](https://github.com/modelcontextprotocol/swift-sdk) | \`pkg:swift/github.com/modelcontextprotocol/swift-sdk\` | 3 |
| PHP | \`mcp/sdk\`, or \`mcp/server\`, \`mcp/client\` and \`mcp/schema\` | [Packagist](https://packagist.org/packages/mcp/sdk) | \`pkg:composer/mcp/\` | 3 |
| Kotlin | \`io.modelcontextprotocol:kotlin-sdk\`, \`kotlin-sdk-client\`, \`kotlin-sdk-server\` | [Maven Central](https://central.sonatype.com/artifact/io.modelcontextprotocol/kotlin-sdk) | \`pkg:maven/io.modelcontextprotocol/kotlin-sdk\` | 3 |

Two things to watch. The names \`mcp\` on PyPI and RubyGems are short, so match them exactly, not as a prefix, or you will catch unrelated packages that start with "mcp". And the \`@modelcontextprotocol\` npm scope also holds the project's tools, such as the [MCP Inspector](https://github.com/modelcontextprotocol/inspector), and reference servers such as \`@modelcontextprotocol/server-everything\`, so a hit in that scope is not always an SDK. Purl formats follow the [package-url type definitions](https://github.com/package-url/purl-spec/tree/main/types): npm scopes are written with \`%40\` for the \`@\` sign, and Go namespaces are lower case.

## Step 1: make an SBOM if you do not have one

[Syft](https://github.com/anchore/syft) is an open-source SBOM generator. It reads a directory or a container image and writes CycloneDX or SPDX JSON. The commands below follow the examples in its README:

\`\`\`
# a source directory, as CycloneDX JSON
syft ./my-service -o cyclonedx-json=./sbom.cdx.json

# a container image, as both SPDX and CycloneDX JSON
syft <image> -o spdx-json=./sbom.spdx.json -o cyclonedx-json=./sbom.cdx.json
\`\`\`

Scan the images you deploy as well as the repositories. An image shows what actually runs, including packages installed at build time that are not in a lockfile.

## Step 2: search the SBOM for MCP packages

Both formats identify a component by its purl: CycloneDX in each component's \`purl\` field ([CycloneDX 1.6 schema](https://cyclonedx.org/docs/1.6/json/)), SPDX 2.3 in a package's \`externalRefs\` entry whose \`referenceType\` is \`purl\` ([SPDX 2.3 schema](https://github.com/spdx/spdx-spec/blob/support/2.3/schemas/spdx-schema.json)). One regular expression covers all ten SDKs:

\`\`\`
RE='^pkg:(npm/(%40|@)modelcontextprotocol/|pypi/mcp(@|$)|maven/io.modelcontextprotocol|nuget/modelcontextprotocol|golang/github.com/modelcontextprotocol/|cargo/rmcp(-macros)?(@|$)|gem/mcp(@|$)|composer/mcp/|swift/github.com/modelcontextprotocol/)'
\`\`\`

**CycloneDX JSON.** This walks the whole document, so it also finds components nested inside other components:

\`\`\`
jq -r --arg re "$RE" '.. | objects | select(.purl? and (.purl | test($re; "i"))) | .purl' sbom.cdx.json
\`\`\`

**SPDX JSON.** This prints the package name, version and purl, separated by tabs:

\`\`\`
jq -r --arg re "$RE" '.packages[] | . as $p | .externalRefs[]? | select(.referenceType == "purl" and (.referenceLocator | test($re; "i"))) | [$p.name, $p.versionInfo, .referenceLocator] | @tsv' sbom.spdx.json
\`\`\`

**A folder of SBOMs, any format, no jq.** Useful when SBOMs from many pipelines land in one bucket:

\`\`\`
grep -ohE 'pkg:[^"]+' sboms/*.json | grep -iE "$RE" | sort | uniq -c | sort -rn
\`\`\`

We tested these commands with jq 1.7 against small CycloneDX 1.6 and SPDX 2.3 files built to each schema. A real SBOM from your generator may differ in detail; if a search finds nothing where you expect a hit, open the file and check how it writes purls.

## Step 3: record what each hit means

A package name tells you MCP code is present. It does not tell you the risk. For every hit, write down:

| Record | Why it matters | How to find it |
| --- | --- | --- |
| Server, client or both | A server exposes tools; a client calls other people's servers | The package: TypeScript v2 and PHP split server and client packages; read the code for the others |
| Where it runs | A local server runs on a laptop with the user's access; a deployed server is reachable over the network | stdio means a local subprocess; a URL means Streamable HTTP, "the transport you deploy" ([Python SDK README](https://github.com/modelcontextprotocol/python-sdk)) |
| Tools it exposes | Each tool is an action a model can trigger | Run \`npx @modelcontextprotocol/inspector --cli <command or URL> --method tools/list\` ([Inspector CLI](https://github.com/modelcontextprotocol/inspector/blob/main/clients/cli/README.md)) |
| Credentials it holds | These decide the blast radius of a misused tool | Environment variables, mounted secrets, the cloud role of the workload it runs on |
| Token handling | Passthrough and wide scopes are named risks | Check that it accepts only tokens issued for it, and which scopes it requests |
| Owner and SDK version | Someone has to patch it | The repository's owners file; the version in the SBOM |

Run the Inspector against a test instance, not production: listing tools is read-only, but calling them is not. Also note that the Inspector stores OAuth tokens and other secrets in the OS keychain where one exists, and otherwise in an unencrypted file unless you supply a key ([Inspector README](https://github.com/modelcontextprotocol/inspector)).

## What an SBOM search will miss

- **Servers built without an official SDK.** Third-party frameworks and hand-written protocol code will not match these names.
- **Servers started at run time.** An MCP client configuration that launches a server with a command such as \`npx\` on a developer's machine fetches the package when it runs, so it is not in your repository's or image's SBOM.
- **Copied code.** Source pasted in from an SDK, rather than installed as a dependency, has no package entry.

Pair the SBOM search with a search of MCP client configuration files on developer machines and in your agent platforms.

## AI-BOM and SBOM, briefly

An SBOM lists the software components in a product. An **AI bill of materials (AI-BOM)** adds the AI parts: models, datasets and the libraries and servers that run them. The standards already have room for it. CycloneDX has a \`machine-learning-model\` component type and model cards, and describes its [AI/ML-BOM](https://cyclonedx.org/capabilities/mlbom/) as "model and dataset transparency". SPDX 3.0 has an [AI profile](https://spdx.github.io/spdx-spec/v3.0.1/model/AI/AI/) for "documenting and sharing information about AI software packages". The purl specification also has \`huggingface\` and \`mlflow\` types for models ([purl types index](https://github.com/package-url/purl-spec/blob/main/purl-types-index.json)).

In practice, many teams start an AI-BOM the way this post does: by filtering the SBOMs they already have. Two more searches on the same files:

\`\`\`
# models identified by purl
grep -ohE 'pkg:(huggingface|mlflow)/[^"]+' sboms/*.json | sort -u

# CycloneDX components declared as machine-learning models
jq -r '.. | objects | select(.type? == "machine-learning-model") | .name' sbom.cdx.json
\`\`\`

## Print this: the MCP inventory checklist

\`\`\`
MCP INVENTORY CHECKLIST

[ ] SBOMs exist for every repository AND every deployed image
[ ] Searched all SBOMs with the MCP SDK pattern (npm, PyPI, Maven,
    NuGet, Go, crates.io, RubyGems, Packagist, Swift)
[ ] Each hit marked: server / client / both
[ ] Each server marked: local (stdio) / deployed (HTTP)
[ ] tools/list captured for each server, from a test instance
[ ] Credentials each server holds written down, with their scope
[ ] Checked: accepts only tokens issued for it (no passthrough)
[ ] Checked: no wildcard or "full access" scopes
[ ] Owner and SDK version recorded; v1 TypeScript upgrades planned
[ ] MCP client configs on developer machines reviewed separately
[ ] Re-run on every release, not once
\`\`\`

## Where Onam fits (that is us)

Onam's AI bill of materials picks the AI libraries and MCP SDKs out of the SBOMs Onam builds for your container images. Recording what each hit means (Step 3) is still your team's job. It is part of AI-SPM, next to the managed AI services Onam finds on AWS, Azure and Google Cloud through read-only cloud roles. Code security runs static analysis on the code itself in 13 languages. Nine of the ten languages with official MCP SDKs are among them.

- **The honest limit:** Rust is not one of the 13 languages. If your MCP server is written with the Rust SDK (\`rmcp\`), Onam's static analysis does not check that server's own code.

${ONAM_PRICES}

:::faq Frequently asked questions
### How do I find MCP servers in my SBOM?
Search the SBOM's package URLs for the official MCP SDK packages, such as \`@modelcontextprotocol/server\` on npm, \`mcp\` on PyPI and \`rmcp\` on crates.io. The jq and grep commands above do this for CycloneDX and SPDX JSON files in one pass.

### What is the package name of the MCP Python SDK?
\`mcp\` on PyPI. The project's README installs it with \`uv add "mcp[cli]"\` or \`pip install "mcp[cli]"\`.

### What is the npm package for the Model Context Protocol SDK?
Version 2 is split into \`@modelcontextprotocol/server\` and \`@modelcontextprotocol/client\`, plus optional middleware packages. Version 1 is \`@modelcontextprotocol/sdk\`, which keeps receiving fixes for at least six months after the v2 release on 27 July 2026.

### Which languages have official MCP SDKs?
Ten, as of 28 November 2026: TypeScript, Python, C#, Go, Rust and Ruby (Tier 1), Java (Tier 2), and Swift, PHP and Kotlin (Tier 3).

### What is the difference between an AI-BOM and an SBOM?
An SBOM lists software components. An AI-BOM lists the AI parts, such as models, datasets, AI libraries and model servers. CycloneDX and SPDX 3.0 can both describe AI components, and filtering an existing SBOM for AI packages is a practical first AI-BOM.

### Is an MCP server a security risk?
It can be, because it lets a model trigger actions with the server's credentials. The MCP project's security best practices name token passthrough, broad scopes and local server compromise as risks. Record each server's tools and credentials so you know what a misused tool could reach.
:::

:::next Where to go next
### What does Onam's AI security cover? | /platform/ai-spm
AI inventory and the AI bill of materials, with the limits listed.
### How does Onam's code security work? | /platform/code-security
Static analysis in 13 languages, libraries and SBOMs.
### Gate pipelines on new findings only | /resources/blog/ci-cd-security-gates-delta-gating
How to block new risk without failing every build on old debt.
### Run a free audit scan | /audit-scan | cta
One read-only scan of one cloud account, no commitment.
:::

## Corrections

Package names, tiers and commands above come from the MCP project's own pages and repositories, the package registries, and the Syft, CycloneDX, SPDX and package-url projects, all read on 28 November 2026. SDKs move quickly: check the [official SDK list](https://modelcontextprotocol.io/docs/sdk) before you rely on the pattern. If anything is wrong or out of date, email hello@onamsecurity.com and it will be corrected.
`,
  },
  {
    slug: "snowflake-security-posture-checklist",
    title: "Snowflake security posture checklist: 15 settings to check",
    seoTitle: "Snowflake Security Checklist: 15 Settings, With SQL Checks",
    category: "SaaS Security",
    tags: ["saas-security","sspm","snowflake","mfa","checklist"],
    excerpt: "Fifteen Snowflake security settings, each with the SQL to check it and the fix: MFA, authentication and network policies, ACCOUNTADMIN, service users, shares.",
    author: "anup-yadav",
    date: "November 28, 2026",
    readTime: "14 min",
    body: `
:::answer
A Snowflake security posture check comes down to four questions: who can sign in, from where, with how much power, and where data can leave. The 15 checks below cover them: Trust Center scanners, MFA and authentication policies, legacy service users and key pairs, network policies, ACCOUNTADMIN, OAuth role blocking, inactive users, password and session policies, SCIM, outbound shares and ad hoc unloads. Each one has the SQL to check it and the fix, from Snowflake's own documentation.
:::

*Every command, parameter and default below was checked against [Snowflake's documentation](https://docs.snowflake.com/) on 28 November 2026. Onam sells a security platform with Snowflake posture checks and says so in its own labelled section below.*

## The Monday question

The question to ask is: *"If someone had a valid password for one of our Snowflake users, what would stop them?"*

That was the question behind the 2024 incidents. On 10 June 2024, Mandiant [reported](https://cloud.google.com/blog/topics/threat-intelligence/unc5537-snowflake-data-theft-extortion) that a threat actor it tracks as UNC5537 was "systematically compromising Snowflake customer instances using stolen customer credentials", and that Mandiant and Snowflake had notified "approximately 165 potentially exposed organizations". Mandiant found no evidence that the access "stemmed from a breach of Snowflake's enterprise environment". It named three factors:

- The accounts "were not configured with multi-factor authentication enabled".
- Credentials stolen by infostealer malware "were still valid, in some cases years after they were stolen".
- The instances "did not have network allow lists in place to only allow access from trusted locations".

All three are account settings you can check with a query. So are the rest of this list.

## Before you run anything

- **Role.** Most queries read the \`SNOWFLAKE.ACCOUNT_USAGE\` views. Run them as ACCOUNTADMIN, or have ACCOUNTADMIN grant your role access, either with IMPORTED PRIVILEGES on the SNOWFLAKE database or with narrower database roles such as SECURITY_VIEWER ([Account Usage](https://docs.snowflake.com/en/sql-reference/account-usage)).
- **Latency.** The USERS, LOGIN_HISTORY and GRANTS_TO_USERS views can lag by up to two hours ([USERS view](https://docs.snowflake.com/en/sql-reference/account-usage/users)).
- **Placeholders.** Replace anything in angle brackets, such as \`<your_account_name>\` and \`<db>\`, with your own names.

## The 15 checks at a glance

| # | Check | Where to look | What good looks like |
| --- | --- | --- | --- |
| 1 | Trust Center scanners | Snowsight, Trust Center | CIS Benchmarks package switched on, violations reviewed |
| 2 | Human password users without MFA | \`ACCOUNT_USAGE.USERS\` | None |
| 3 | Account authentication policy | \`POLICY_REFERENCES\` | \`MFA_ENROLLMENT = 'REQUIRED'\` set on the account |
| 4 | Single-factor sign-ins | \`ACCOUNT_USAGE.LOGIN_HISTORY\` | No password sign-ins without a second factor |
| 5 | Legacy service users | \`ACCOUNT_USAGE.USERS\` | No \`TYPE = LEGACY_SERVICE\` users |
| 6 | Service user credentials | \`USERS\`, \`DESC USER\` | Key pairs or workload identity, rotated |
| 7 | Network policies | \`SHOW PARAMETERS\`, \`POLICY_REFERENCES\` | Account policy active; tighter policies on service users |
| 8 | ACCOUNTADMIN holders | \`SHOW GRANTS OF ROLE\` | Few people, at least two, MFA, nobody's default role |
| 9 | Privileged roles in OAuth | \`SHOW PARAMETERS\` | Admin roles blocked from OAuth sessions |
| 10 | Inactive users | \`ACCOUNT_USAGE.USERS\` | Disabled or removed after your threshold |
| 11 | Password policy | \`SHOW PASSWORD POLICIES\` | A custom policy set on the account |
| 12 | Session policy | \`SHOW SESSION POLICIES\` | Idle timeouts set, not left at defaults |
| 13 | SCIM provisioning | \`SHOW SECURITY INTEGRATIONS\` | Users created and removed from your identity provider |
| 14 | Outbound shares | \`SHOW SHARES\` | Every share and consumer account known |
| 15 | Ad hoc unloads | \`SHOW PARAMETERS\` | Unloads only through named stages and storage integrations |

## 1. Turn on the Trust Center's CIS Benchmarks scanners

**Check.** Open the Trust Center in Snowsight. To give someone access without ACCOUNTADMIN, grant a Trust Center application role ([Trust Center](https://docs.snowflake.com/en/user-guide/trust-center/overview)):

\`\`\`
USE ROLE ACCOUNTADMIN;
CREATE ROLE trust_center_viewer_role;
GRANT APPLICATION ROLE SNOWFLAKE.TRUST_CENTER_VIEWER TO ROLE trust_center_viewer_role;
\`\`\`

**Why.** Snowflake's Security Essentials scanner package "is enabled by default" and checks, among other things, that human password users are enrolled in MFA. The CIS Benchmarks package evaluates the account against the CIS Snowflake Benchmarks, but scanner packages "are deactivated by default", apart from Security Essentials. Note its own caveat on benchmark 3.1: it flags a missing account-level network policy but "doesn't evaluate whether the appropriate IP addresses" are in it.

**Fix.** Switch on the CIS Benchmarks package (a TRUST_CENTER_ADMIN task). It runs once a day by default. Enabled scanners can add serverless compute cost, so read Snowflake's cost notes first.

## 2. Find human password users without MFA

**Check.**

\`\`\`
SELECT name, type, has_password, has_mfa, last_success_login
FROM SNOWFLAKE.ACCOUNT_USAGE.USERS
WHERE deleted_on IS NULL
  AND (type IS NULL OR type = 'PERSON')
  AND has_password = TRUE
  AND has_mfa = FALSE
ORDER BY last_success_login DESC;
\`\`\`

A user with no TYPE set is treated as a human user ([deprecation plan](https://docs.snowflake.com/en/user-guide/security-mfa-rollout)).

**Why.** This is Mandiant's first factor. Snowflake is also removing single-factor passwords: its timeline put the last phase, where "human users cannot authenticate with a password alone", at August to October 2026, account by account, with dates that "may be extended". Check the Strong Authentication Hub for your account's date instead of assuming it has passed.

**Fix.** \`ALTER USER <name> ENROLL MFA;\` sends the user an email prompt to add a method, if their email is verified ([MFA](https://docs.snowflake.com/en/user-guide/security-mfa)). If the user signs in through SSO and never needs a password, set the password property to NULL with ALTER USER, as Snowflake's [password guidance](https://docs.snowflake.com/en/user-guide/password-authentication) recommends.

## 3. Set an authentication policy on the account

**Check.**

\`\`\`
SHOW AUTHENTICATION POLICIES;

SELECT policy_name, policy_kind
FROM TABLE(<db>.INFORMATION_SCHEMA.POLICY_REFERENCES(
  REF_ENTITY_DOMAIN => 'ACCOUNT',
  REF_ENTITY_NAME => '<your_account_name>'));
\`\`\`

The second query lists every policy attached to the account, so keep its output: checks 7, 11 and 12 use it too.

**Why.** Accounts created before the 2024_08 behavior change bundle must be configured to require MFA for all human users. Newer accounts require it by default, but an administrator can opt out with \`MFA_ENROLLMENT=OPTIONAL\` ([MFA](https://docs.snowflake.com/en/user-guide/security-mfa)).

**Fix.** From Snowflake's [authentication policy docs](https://docs.snowflake.com/en/user-guide/authentication-policies):

\`\`\`
CREATE AUTHENTICATION POLICY require_mfa_authentication_policy
  MFA_ENROLLMENT = 'REQUIRED'
  MFA_POLICY = (ENFORCE_MFA_ON_EXTERNAL_AUTHENTICATION = 'NONE');

ALTER ACCOUNT SET AUTHENTICATION POLICY require_mfa_authentication_policy;
\`\`\`

Use \`'ALL'\` instead of \`'NONE'\` to require Snowflake MFA from SSO users too. If you restrict \`CLIENT_TYPES\`, include \`SNOWFLAKE_UI\`, because Snowsight is the only place users can enroll. Snowflake recommends passkeys among the MFA methods, and documents a break-glass pattern so a strict policy cannot lock every administrator out.

## 4. Look for sign-ins with no second factor

**Check.**

\`\`\`
SELECT user_name, first_authentication_factor, reported_client_type,
       is_success, COUNT(*) AS attempts
FROM SNOWFLAKE.ACCOUNT_USAGE.LOGIN_HISTORY
WHERE event_timestamp > DATEADD(day, -30, CURRENT_TIMESTAMP())
  AND second_authentication_factor IS NULL
GROUP BY 1, 2, 3, 4
ORDER BY attempts DESC;
\`\`\`

\`SECOND_AUTHENTICATION_FACTOR\` is NULL when MFA was not used ([LOGIN_HISTORY](https://docs.snowflake.com/en/sql-reference/account-usage/login_history)). Key-pair and OAuth sign-ins will appear too, which is expected; the rows to chase are those whose first factor is a password.

**Why.** Check 2 shows configuration; this shows behaviour. It finds the BI tool or script still signing in with a password, and failed attempts against users who should not have one. The view keeps a year of history, so you can also look back.

**Fix.** Move each password sign-in to MFA, SSO, or for services a key pair (check 6). Snowflake's MFA page also shows how to find users relying on cached MFA tokens: filter on \`SECOND_AUTHENTICATION_FACTOR = 'MFA_TOKEN'\`.

## 5. Retire legacy service users

**Check.**

\`\`\`
SELECT name, has_password, has_rsa_public_key, has_pat,
       has_workload_identity, last_success_login
FROM SNOWFLAKE.ACCOUNT_USAGE.USERS
WHERE deleted_on IS NULL
  AND type = 'LEGACY_SERVICE';
\`\`\`

**Why.** \`LEGACY_SERVICE\` exists to let a non-human user keep a password during migration. Snowflake's plan says that when the last phase is enforced, these users "are migrated to \`TYPE=SERVICE\`, which prevents them from using a password" ([deprecation plan](https://docs.snowflake.com/en/user-guide/security-mfa-rollout)). If the pipeline still depends on the password that day, it stops.

**Fix.** Give the workload a key pair or workload identity federation first, then \`ALTER USER <name> SET TYPE = SERVICE;\`. A SERVICE user cannot sign in with a password or enroll in MFA ([user types](https://docs.snowflake.com/en/user-guide/admin-user-management)).

## 6. Check how service users authenticate, and rotate their keys

**Check.**

\`\`\`
SELECT name, type, has_rsa_public_key, has_pat, has_workload_identity, last_success_login
FROM SNOWFLAKE.ACCOUNT_USAGE.USERS
WHERE deleted_on IS NULL
  AND type IN ('SERVICE', 'LEGACY_SERVICE');

DESC USER <service_user>
  ->> SELECT "property", "value" FROM $1 WHERE "property" = 'RSA_PUBLIC_KEY_FP';
\`\`\`

The second statement uses Snowflake's pipe operator to read the key fingerprint, as in the [key-pair docs](https://docs.snowflake.com/en/user-guide/key-pair-auth).

**Why.** A private key that never changes is a password with a longer name. Key-pair authentication needs "as a minimum, a 2048-bit RSA key pair", and Snowflake says "it is safer to generate encrypted keys".

**Fix.** Rotate without downtime using the second key slot: set the new key on \`RSA_PUBLIC_KEY_2\`, move the client to the new private key, then \`ALTER USER <service_user> UNSET RSA_PUBLIC_KEY;\`. Keep private keys in a secrets manager, not in the repository.

## 7. Activate network policies, then tighten them per user

**Check.**

\`\`\`
SHOW PARAMETERS LIKE 'network_policy' IN ACCOUNT;
SHOW NETWORK POLICIES;

SELECT policy_name, policy_kind
FROM TABLE(<db>.INFORMATION_SCHEMA.POLICY_REFERENCES(
  REF_ENTITY_DOMAIN => 'USER',
  REF_ENTITY_NAME => '<service_user>'));
\`\`\`

**Why.** Mandiant's third factor. A policy "doesn't restrict network traffic until it is activated". Policies apply at three levels, and the most specific wins: account, then user, then security integration ([network policies](https://docs.snowflake.com/en/user-guide/network-policies)). That lets you pin a service user to the addresses its workload runs from, while people work from the account's wider list.

**Fix.** Snowflake recommends network rules rather than the older \`ALLOWED_IP_LIST\` parameter. Build the rule, add it to a policy, then activate:

\`\`\`
ALTER ACCOUNT SET NETWORK_POLICY = <account_policy>;
ALTER USER <service_user> SET NETWORK_POLICY = <service_policy>;
\`\`\`

Your current IP address must be in the allowed list, or Snowflake returns an error when you activate the account policy. SCIM, Snowflake OAuth and External OAuth integrations can carry their own policies too.

## 8. Know exactly who holds ACCOUNTADMIN

**Check.**

\`\`\`
SHOW GRANTS OF ROLE ACCOUNTADMIN;

SELECT u.name, u.type, u.has_mfa, u.email, u.default_role, u.last_success_login
FROM SNOWFLAKE.ACCOUNT_USAGE.GRANTS_TO_USERS g
JOIN SNOWFLAKE.ACCOUNT_USAGE.USERS u ON u.name = g.grantee_name
WHERE g.role = 'ACCOUNTADMIN'
  AND g.deleted_on IS NULL
  AND u.deleted_on IS NULL;
\`\`\`

The SHOW command also lists roles that have been granted ACCOUNTADMIN, which the view does not ([SHOW GRANTS](https://docs.snowflake.com/en/sql-reference/sql/show-grants)).

**Why.** Snowflake calls ACCOUNTADMIN "the most powerful role in the system" and recommends: assign it to a limited number of people, to at least two users, require MFA for all of them, and give them current employees' email addresses ([access control considerations](https://docs.snowflake.com/en/user-guide/security-access-control-considerations)).

**Fix.** Revoke it from anyone who does not need it. Do not make ACCOUNTADMIN anyone's default role, so administrators switch to it on purpose, and do not use it for automated scripts.

## 9. Keep admin roles out of OAuth sessions

**Check.**

\`\`\`
SHOW PARAMETERS LIKE '%PRIVILEGED_ROLES_TO_BLOCKED_LIST' IN ACCOUNT;
SHOW SECURITY INTEGRATIONS;
DESC SECURITY INTEGRATION <integration_name>;
\`\`\`

**Why.** \`OAUTH_ADD_PRIVILEGED_ROLES_TO_BLOCKED_LIST\` and \`EXTERNAL_OAUTH_ADD_PRIVILEGED_ROLES_TO_BLOCKED_LIST\` both default to \`TRUE\`. When true, ACCOUNTADMIN, ORGADMIN, GLOBALORGADMIN and SECURITYADMIN cannot be the primary role of a session created from an OAuth token ([parameters](https://docs.snowflake.com/en/sql-reference/parameters)). If either reads \`FALSE\`, a stolen OAuth token for an admin is worth more.

**Fix.** \`ALTER ACCOUNT SET OAUTH_ADD_PRIVILEGED_ROLES_TO_BLOCKED_LIST = TRUE;\` and the same for the External OAuth parameter, then confirm each integration's \`BLOCKED_ROLES_LIST\` in the DESC output.

## 10. Disable inactive users

**Check.** We use 90 days; set your own threshold.

\`\`\`
SELECT name, type, disabled, last_success_login, created_on
FROM SNOWFLAKE.ACCOUNT_USAGE.USERS
WHERE deleted_on IS NULL
  AND (last_success_login IS NULL
       OR last_success_login < DATEADD(day, -90, CURRENT_TIMESTAMP()))
ORDER BY last_success_login NULLS FIRST;
\`\`\`

\`LAST_SUCCESS_LOGIN\` can be NULL if the user never signed in or the last sign-in is older than the view's one-year history.

**Why.** Mandiant found stolen credentials still working years later. An account nobody uses is one nobody notices being used.

**Fix.** \`ALTER USER <name> SET DISABLED = TRUE;\` first, then drop the user once its owner confirms. The Trust Center also lists inactive users as one of its common use cases.

## 11. Set a password policy on the account

**Check.**

\`\`\`
SHOW PASSWORD POLICIES;
\`\`\`

Then confirm one is attached to the account with the POLICY_REFERENCES query from check 3.

**Why.** Without a custom policy, Snowflake enforces a built-in one. MFA does not make passwords irrelevant: break-glass users still sign in with one, and Snowflake's break-glass pattern pairs a vaulted password with one-time passcodes.

**Fix.** Create a policy and set it on the account. In a new policy, \`PASSWORD_MIN_LENGTH\` defaults to 14, \`PASSWORD_MAX_AGE_DAYS\` to 90, \`PASSWORD_MAX_RETRIES\` to 5 and \`PASSWORD_LOCKOUT_TIME_MINS\` to 15 ([CREATE PASSWORD POLICY](https://docs.snowflake.com/en/sql-reference/sql/create-password-policy)). Set values that match your own standard:

\`\`\`
CREATE PASSWORD POLICY <db>.<schema>.account_password_policy
  PASSWORD_MIN_LENGTH = 14
  PASSWORD_HISTORY = 5;

ALTER ACCOUNT SET PASSWORD POLICY <db>.<schema>.account_password_policy;
\`\`\`

The policy applies to new passwords, so set \`MUST_CHANGE_PASSWORD = TRUE\` on users who need to comply now.

## 12. Set a session policy

**Check.**

\`\`\`
SHOW SESSION POLICIES;
\`\`\`

Then confirm one is attached with the POLICY_REFERENCES query from check 3.

**Why.** Snowflake's documented default idle timeout is four hours for programmatic sessions and 18 hours for Snowsight, and "by default, no maximum lifespan is enforced" ([session policies](https://docs.snowflake.com/en/user-guide/session-policies)). An unattended browser session stays usable for most of a day.

**Fix.** A session policy can set the idle timeout from 5 minutes to 24 hours, and a maximum lifespan of up to 30 days:

\`\`\`
CREATE SESSION POLICY <db>.<schema>.account_session_policy
  SESSION_IDLE_TIMEOUT_MINS = 60
  SESSION_UI_IDLE_TIMEOUT_MINS = 30;

ALTER ACCOUNT SET SESSION POLICY <db>.<schema>.account_session_policy;
\`\`\`

## 13. Provision users through SCIM

**Check.**

\`\`\`
SHOW SECURITY INTEGRATIONS;
\`\`\`

Look for an integration created with \`TYPE = SCIM\`.

**Why.** Without SCIM, someone who leaves the company is removed from the identity provider but may keep a Snowflake user. Snowflake supports SCIM 2.0 with Okta, Microsoft Entra ID and custom identity providers. The SCIM role, such as \`OKTA_PROVISIONER\`, must own the users and roles it imports, or updates from the identity provider "will not be synced" ([SCIM support](https://docs.snowflake.com/en/user-guide/scim-intro)).

**Fix.** Create the integration for your identity provider ([Okta example](https://docs.snowflake.com/en/user-guide/scim-okta)):

\`\`\`
CREATE OR REPLACE SECURITY INTEGRATION okta_provisioning
  TYPE = SCIM
  SCIM_CLIENT = 'okta'
  RUN_AS_ROLE = 'OKTA_PROVISIONER';
\`\`\`

## 14. List every outbound share

**Check.**

\`\`\`
SHOW SHARES
  ->> SELECT "name", "database_name", "to", "owner"
      FROM $1
      WHERE "kind" = 'OUTBOUND';
\`\`\`

**Why.** \`OUTBOUND\` means "your account is sharing data with other accounts", and the \`to\` column lists the consumer accounts ([SHOW SHARES](https://docs.snowflake.com/en/sql-reference/sql/show-shares)). A share created for a past project keeps working until someone removes it.

**Fix.** For each share, confirm an owner and a reason. Remove consumers that no longer need it with \`ALTER SHARE <share> REMOVE ACCOUNTS = <consumer_account>;\` ([ALTER SHARE](https://docs.snowflake.com/en/sql-reference/sql/alter-share)).

## 15. Stop ad hoc unloads to cloud storage

**Check.**

\`\`\`
SHOW PARAMETERS LIKE 'PREVENT_UNLOAD_TO_INLINE_URL' IN ACCOUNT;
SHOW PARAMETERS LIKE 'REQUIRE_STORAGE_INTEGRATION_FOR_STAGE_%' IN ACCOUNT;
\`\`\`

**Why.** All three parameters default to \`FALSE\` ([parameters](https://docs.snowflake.com/en/sql-reference/parameters)). With \`PREVENT_UNLOAD_TO_INLINE_URL\` off, a user can run COPY INTO with a cloud storage URL and credentials typed into the statement. Mandiant described UNC5537 creating temporary stages and using COPY INTO to stage data, so these are the statements worth controlling.

**Fix.**

\`\`\`
ALTER ACCOUNT SET PREVENT_UNLOAD_TO_INLINE_URL = TRUE;
ALTER ACCOUNT SET REQUIRE_STORAGE_INTEGRATION_FOR_STAGE_CREATION = TRUE;
ALTER ACCOUNT SET REQUIRE_STORAGE_INTEGRATION_FOR_STAGE_OPERATION = TRUE;
\`\`\`

Then external stages need a storage integration, which an administrator controls, instead of keys pasted into SQL. Check with your data engineers first: jobs that unload with inline credentials will fail.

## Print this: the Snowflake posture checklist

\`\`\`
SNOWFLAKE SECURITY POSTURE CHECKLIST            Account: ________  Date: ______

[ ]  1  Trust Center: CIS Benchmarks scanner package on; violations reviewed
[ ]  2  No human password users without MFA (ACCOUNT_USAGE.USERS)
[ ]  3  Authentication policy on the account with MFA_ENROLLMENT = 'REQUIRED'
[ ]  4  LOGIN_HISTORY: no password sign-ins without a second factor (30 days)
[ ]  5  No TYPE = LEGACY_SERVICE users left
[ ]  6  Service users on key pairs or workload identity; keys rotated
[ ]  7  Account network policy active; service users pinned to their IPs
[ ]  8  ACCOUNTADMIN: few holders, at least two, all MFA, nobody's default role
[ ]  9  OAuth: privileged roles blocked (both parameters TRUE)
[ ] 10  Users inactive past ___ days disabled
[ ] 11  Custom password policy set on the account
[ ] 12  Session policy set; idle timeouts chosen, not defaults
[ ] 13  SCIM integration provisions and removes users
[ ] 14  Every OUTBOUND share has an owner and a reason
[ ] 15  PREVENT_UNLOAD_TO_INLINE_URL and storage integrations required

Re-run after every new integration, admin change or audit.
\`\`\`

## Where Onam fits (that is us)

Onam's SaaS security runs posture checks on nine platforms: Microsoft 365, SharePoint, Google Workspace, GitHub, GitLab, Bitbucket Cloud, Snowflake, Dynamics 365 and Okta. For Snowflake, the checks come from a CIS Snowflake rule pack in our catalogue. We do not quote that pack's size as a count of working checks, because not every catalogue entry has checking logic yet. The point is to run checks like the ones above continuously, next to your cloud posture, instead of once a quarter by hand.

- **The honest limit:** Onam links one person's accounts across Google Workspace, Microsoft 365 and Entra, AWS, Azure, Google Cloud, Kubernetes and OCI. Snowflake is not in that list yet, so a Snowflake user is not tied to the same person's other identities in Onam.

:::faq Frequently asked questions
### How do I enforce MFA in Snowflake?
Create an authentication policy with \`MFA_ENROLLMENT = 'REQUIRED'\` and set it on the account with \`ALTER ACCOUNT SET AUTHENTICATION POLICY\`. Add \`MFA_POLICY = (ENFORCE_MFA_ON_EXTERNAL_AUTHENTICATION = 'ALL')\` if SSO users must also use Snowflake MFA.

### How do I find Snowflake users without MFA?
Query \`SNOWFLAKE.ACCOUNT_USAGE.USERS\` for users that are not deleted, have TYPE PERSON or no type, have \`HAS_PASSWORD = TRUE\` and have \`HAS_MFA = FALSE\`. Check 2 above has the full query.

### How do I check if a network policy is set in Snowflake?
Run \`SHOW PARAMETERS LIKE 'network_policy' IN ACCOUNT;\` for the account level. For a user, call the \`POLICY_REFERENCES\` table function with \`REF_ENTITY_DOMAIN => 'USER'\` and the user's name. A policy only restricts traffic once it is activated.

### Is MFA mandatory in Snowflake now?
Snowflake is phasing out single-factor password sign-ins. MFA became mandatory for Snowsight password users first, and its plan put the final phase, where human users cannot sign in with a password alone, at August to October 2026, with enforcement dates that vary by account and may be extended. The Strong Authentication Hub shows your account's date.

### What is the Snowflake Trust Center?
A Snowsight feature that runs scanners against your account and reports violations and detections. The Security Essentials package is always on; the CIS Benchmarks package, which checks the account against the CIS Snowflake Benchmarks, must be switched on.

### What caused the 2024 Snowflake customer data thefts?
Mandiant's report of 10 June 2024 traced every incident it responded to back to stolen customer credentials, and found no evidence of a breach of Snowflake's enterprise environment. It named three factors: no MFA, stolen credentials that had never been rotated, and no network allow lists.
:::

:::next Where to go next
### What does Onam check in SaaS platforms? | /platform/saas-security
Posture checks on nine SaaS platforms, including Snowflake.
### Run a cloud access review | /resources/blog/cloud-access-review-checklist
The same who-has-what questions, for AWS, Azure and Google Cloud.
### Plan a data security programme | /resources/blog/dspm-implementation-checklist
Find the data stores first, then decide what protects them.
### Run a free audit scan | /audit-scan | cta
One read-only scan of one cloud account, no commitment.
:::

## Corrections

Every SQL statement, parameter and default above comes from Snowflake's documentation, and the 2024 incident details from Mandiant's report of 10 June 2024, all read on 28 November 2026. Snowflake changes defaults through behavior change bundles, so check the linked page before you rely on a default. If anything is wrong or out of date, email hello@onamsecurity.com and it will be corrected.
`,
  },
  {
    slug: "cloud-security-aws-azure-google-cloud-oracle",
    title: "Which cloud security platforms cover AWS, Azure, Google Cloud and Oracle Cloud in one place?",
    seoTitle: "Cloud Security for AWS, Azure, GCP and Oracle: 2026 Guide",
    category: "Buyer's Guide",
    tags: ["multicloud","cspm","oci","vendor-list"],
    excerpt: "Fifteen cloud security platforms checked against their own pages: which cover AWS, Azure, Google Cloud and Oracle Cloud (OCI), and which add Alibaba Cloud and IBM Cloud.",
    author: "anup-yadav",
    date: "November 28, 2026",
    readTime: "9 min",
    body: `
:::answer
Most major cloud security platforms now cover AWS, Azure, Google Cloud and Oracle Cloud (OCI) in one console. On their own pages, Wiz, Orca, Cortex Cloud, CrowdStrike, FortiCNAPP, Tenable, Sysdig, Check Point, Aqua, Trend Vision One and Prowler all name OCI. Microsoft Defender for Cloud, Google Security Command Center and AWS Security Hub cover the big three but do not name OCI. Cortex Cloud also names Alibaba Cloud and IBM Cloud.
:::

*We read each vendor's own product pages and documentation on 28 November 2026. Onam sells a multi-cloud security platform and is in the table; its row is labelled. "Not named" means we did not find the cloud on the vendor's pages, not proof it is unsupported.*

## Coverage by cloud, from each vendor's own pages

| Platform | AWS | Azure | Google Cloud | OCI | Alibaba Cloud | IBM Cloud |
| --- | --- | --- | --- | --- | --- | --- |
| Aqua Security | Yes | Yes | Yes | Yes | Yes | Not named |
| AWS Security Hub CSPM | Yes | Yes | Yes | Not named | Not named | Not named |
| Check Point CloudGuard | Yes | Yes | Yes | Yes | Yes | Not named |
| Cortex Cloud (Palo Alto Networks) | Yes | Yes | Yes | Yes, with limits | Yes, with limits | Yes, with limits |
| CrowdStrike Falcon Cloud Security | Yes | Yes | Yes | Yes | Not named | Not named |
| Google Security Command Center | Yes (Enterprise tier) | Yes (Enterprise tier) | Yes | Not named | Not named | Not named |
| Lacework FortiCNAPP (Fortinet) | Yes | Yes | Yes | Yes | Not named | Not named |
| Microsoft Defender for Cloud | Yes | Yes | Yes | Not named | Not named | Not named |
| Orca Security | Yes | Yes | Yes | Yes | Yes | Not named |
| Prowler (open source) | Yes | Yes | Yes | Yes | Yes | Not named |
| Sysdig Secure | Yes | Yes | Yes | Yes, with limits | Not named | Not named |
| Tenable Cloud Security | Yes | Yes | Yes | Yes | Yes | Not named |
| Trend Vision One Cloud Risk Management | Yes | Yes | Yes | Yes (Vision One only) | Yes (Vision One only) | Not named |
| Wiz | Yes | Yes | Yes | Yes | See note | Not named |
| Onam Security (us) | Yes | Yes | Yes | Yes | Yes | Yes |

We could not check SentinelOne: its site refused our requests on 28 November 2026.

## What each vendor says about the less common clouds

- **Aqua Security.** "Aqua CSPM supports integrations with the following types of cloud accounts", listing AWS, Azure, Google Cloud, "Oracle Cloud Infrastructure (OCI)" and Alibaba Cloud ([Aqua support article](https://support.aquasec.com/support/solutions/articles/16000177779-cloud-accounts), dated May 2024).
- **Check Point CloudGuard.** The posture management admin guide has "Onboarding Oracle Cloud Infrastructure Environments" and "Onboarding Alibaba Cloud Accounts" ([CloudGuard onboarding](https://sc1.checkpoint.com/documents/Infinity_Portal/WebAdminGuides/EN/CloudGuard-PM-Admin-Guide/Documentation/Getting-Started/Onboarding.htm)).
- **Cortex Cloud.** "Cortex Cloud currently supports onboarding the following cloud service providers", naming AWS, Azure, Google Cloud, OCI, Alibaba Cloud and IBM Cloud. The same page lists limits: for OCI, "Currently only tenancy-level (organization) onboarding is supported"; for Alibaba Cloud and IBM Cloud, "Currently only single account onboarding is supported" ([Cortex Cloud CSP onboarding](https://cortex-docs.paloaltonetworks.com/cortex-cloud-runtime-security/onboard-and-configure/deployment-steps-and-checklist/cloud-service-provider-csp-onboarding)).
- **CrowdStrike.** "Get a unified view of your OCI security posture" ([CrowdStrike OCI page](https://www.crowdstrike.com/en-us/platform/cloud-security/oracle-cloud-infrastructure-oci/)).
- **Lacework FortiCNAPP.** Fortinet's compliance page names "Microsoft Azure, Google Cloud, Oracle Cloud Infrastructure, and Kubernetes environments" alongside AWS ([Fortinet cloud compliance](https://www.fortinet.com/solutions/cloud-security/cloud-compliance)).
- **Orca Security.** On OCI: "Covers all your Oracle Cloud configurations" ([Orca OCI page](https://orca.security/partners/technology/oracle-cloud-infrastructure/)). On Alibaba Cloud: "Orca Security has expanded coverage for Alibaba Cloud" ([Orca blog, 2022](https://orca.security/resources/blog/expanding-cloud-security-for-alibaba-cloud/)).
- **Prowler.** The project's README lists OCI and Alibaba Cloud as official providers next to AWS, Azure and Google Cloud ([Prowler on GitHub](https://github.com/prowler-cloud/prowler)).
- **Sysdig Secure.** "Oracle Cloud coverage includes Cloud Security Posture Management (CSPM)", with automatic and selective account onboarding not yet supported on OCI ([Sysdig docs](https://docs.sysdig.com/en/sysdig-secure/connect-oracle-cloud/)).
- **Tenable.** "Tenable collects inventory and configuration data from Oracle Cloud API" ([Tenable OCI docs](https://docs.tenable.com/cloud-exposure/Content/connect/oci/connect-an-oci-tenancy.htm)), and the same from "Alibaba Cloud APIs" ([Tenable Alibaba docs](https://docs.tenable.com/cloud-exposure/Content/connect/alibaba-cloud/alibaba-cloud-overview.htm)).
- **Trend Vision One.** Its knowledge base covers AWS, Azure, Alibaba Cloud, Google Cloud and OCI, and says Alibaba Cloud and OCI are "currently available only in" Vision One, not in Cloud One Conformity ([Trend knowledge base](https://www.trendmicro.com/trendaivisiononecloudriskmanagement/knowledge-base/)).
- **Wiz.** "Wiz scans your entire Oracle Cloud Infrastructure stack, not just the infrastructure layer" ([Wiz OCI page](https://www.wiz.io/lp/nb-oci)). Wiz has an Alibaba Cloud page, but the pages we read did not describe posture checks for it, so we marked it "see note".

**The big three's own tools.**
- Microsoft says Defender for Cloud evaluates resources "across Azure, Amazon Web Services (AWS), and Google Cloud Platform (GCP)" ([Microsoft Learn](https://learn.microsoft.com/en-us/azure/defender-for-cloud/security-policy-concept)).
- AWS documents how to "integrate Microsoft Azure with AWS Security Hub CSPM", with a matching page for Google Cloud ([AWS docs](https://docs.aws.amazon.com/securityhub/latest/userguide/securityhub-azure.html)).
- Google lets you "connect Security Command Center Enterprise tier to your Amazon Web Services (AWS) environment", and to Azure ([Google Cloud docs](https://docs.cloud.google.com/security-command-center/docs/connect-scc-to-aws)).

## "Covers OCI" is where the questions start

A logo on a page tells you a cloud can be connected, not how deep the checks go. Before you shortlist, ask every vendor, including us:

1. **How many posture checks run on each cloud?** Ask for the per-cloud count of working checks, not the all-cloud total. Your third cloud may get far fewer checks than your first.
2. **How is each cloud onboarded?** Several vendors document limits on the less common clouds, such as tenancy-level only, single account only, standard regions only, or no automatic onboarding.
3. **Is it one graph or several silos?** Can an attack path start in AWS and end in an OCI database, or is each cloud analysed on its own?
4. **Which features stop at the big three?** Identity analysis, data security, AI security and threat detection often cover fewer clouds than posture does.
5. **Which compliance benchmarks are mapped per cloud?** For example, the CIS benchmark for OCI, not only CIS for AWS.

Then connect two or three shortlisted tools to the same non-production accounts on every cloud you run and compare what each finds on your least common cloud.

## Where Onam fits (that is us)

Onam's posture rules cover seven clouds: AWS, Azure, Google Cloud, OCI, Alibaba Cloud, IBM Cloud and Kubernetes. Its catalogue holds 12,912 rule definitions, published per cloud: AWS 2,983, Azure 2,306, OCI 2,275, Google Cloud 1,826, Alibaba Cloud 1,785, Kubernetes 1,072 and IBM Cloud 665. These are definitions, not working checks: the catalogue includes rules that are switched off or have no check yet. All clouds write into one security graph, so an attack path can start in one cloud and end in another.

- **The honest limit:** coverage is not equal across clouds or features. IBM Cloud has the fewest rule definitions, and AI security does not cover OCI, Alibaba Cloud or IBM Cloud. Onam is also a young company with no public reference customers yet, so test it on your own accounts before you decide.

${ONAM_PRICES}

:::faq Frequently asked questions
### Which cloud security platforms support Oracle Cloud (OCI)?
On their own pages, as of 28 November 2026: Wiz, Orca Security, Cortex Cloud, CrowdStrike Falcon Cloud Security, Lacework FortiCNAPP, Tenable, Sysdig Secure, Check Point CloudGuard, Aqua Security, Trend Vision One, Prowler and Onam. We did not find OCI named for Microsoft Defender for Cloud, Google Security Command Center or AWS Security Hub CSPM.

### Does Microsoft Defender for Cloud support Oracle Cloud?
Microsoft's documentation describes Defender for Cloud policies across Azure, AWS and Google Cloud. We did not find OCI named for Defender for Cloud posture on the pages we read.

### Which CSPM tools support Alibaba Cloud and IBM Cloud?
Alibaba Cloud is named by Aqua, Check Point, Cortex Cloud, Orca, Prowler, Tenable, Trend Vision One and Onam. IBM Cloud is named by Cortex Cloud (single account onboarding only; [Cortex Cloud CSP onboarding](https://cortex-docs.paloaltonetworks.com/cortex-cloud-runtime-security/onboard-and-configure/deployment-steps-and-checklist/cloud-service-provider-csp-onboarding)) and Onam.

### Is one tool for all clouds better than each cloud's native tool?
It depends on the questions you need answered. Native tools are deep on their own cloud. A multi-cloud platform gives one inventory, one set of rules and one graph, which matters when risk crosses from one cloud to another.

### Does AWS Security Hub cover Azure and Google Cloud?
Yes. AWS documents Security Hub CSPM integrations for Microsoft Azure and Google Cloud.
:::

## Corrections

Every vendor statement above is quoted from that vendor's own page or documentation, read on 28 November 2026. Some pages are older (Orca's Alibaba post is from 2022, Aqua's article from 2024), and coverage changes often, so check the linked page before you buy. If anything is wrong or out of date, including anything about us, email hello@onamsecurity.com and it will be corrected.

*Read next: [Best CSPM tools in 2026](/resources/blog/best-cspm-tools), [Oracle Cloud security posture](/solutions/oci), [Wiz alternatives](/resources/blog/wiz-alternatives), and [what a cloud attack path is](/learn/cloud-attack-path).*
`,
  },
  {
    slug: "fedramp-continuous-monitoring-2026",
    title: "FedRAMP continuous monitoring (ConMon) in 2026: deliverables, tools and the new rules",
    seoTitle: "FedRAMP ConMon 2026: Deliverables, Tools and New Rules",
    category: "Compliance",
    tags: ["fedramp","compliance","conmon","government"],
    excerpt: "FedRAMP ConMon in 2026: the Consolidated Rules replace the old monthly routine, mandatory from 1 January 2027. Deliverables, deadlines, scanning and what a tool must produce.",
    author: "anup-yadav",
    date: "November 28, 2026",
    readTime: "10 min",
    body: `
:::answer
FedRAMP continuous monitoring (ConMon) is the work a cloud provider does after certification to show its controls still hold. In 2026 FedRAMP replaced the old monthly POA&M, inventory and scan routine with its Consolidated Rules for 2026: an Ongoing Certification Report every 3 months, vulnerability reporting at least monthly, and set deadlines for significant changes and incidents. They take mandatory effect on 1 January 2027.
:::

*Every FedRAMP and NIST statement below is quoted from fedramp.gov or nist.gov, read on 28 November 2026. Onam sells a cloud security platform and is not a 3PAO; where we describe it, it is labelled. This is a guide, not legal or authorization advice: your Authorizing Official and your 3PAO have the final word.*

## What changed in 2026

On 24 June 2026 FedRAMP moved its older guidance to a legacy site. Each legacy page now says: "All materials in the FedRAMP Legacy Documentation site are intended only for reference during the transition to FedRAMP's Consolidated Rules for 2026" ([FedRAMP legacy ConMon overview](https://www.fedramp.gov/legacy/playbook/csp/continuous-monitoring/overview/)).

The timeline, from [FedRAMP's 2026 timeline](https://www.fedramp.gov/2026/timeline/):

- **From 4 July 2026:** providers could adopt the new rules early.
- **1 January 2027:** "The Consolidated Rules for 2026 take mandatory effect for all stakeholders".
- **11 June 2027:** "FedRAMP will no longer accept applications for new FedRAMP Rev5" certifications.

FedRAMP says the rules are "valid until December 31, 2028" ([notice 0009](https://www.fedramp.gov/notices/0009/)).

## The new ConMon rules at a glance

Continuous monitoring is now spread across several named rulesets. Each one has its own adoption date for providers with an existing Rev5 certification: "Providers with an existing FedRAMP Certification MUST adopt the ruleset by this date" ([Rev5 deadlines](https://www.fedramp.gov/2026/providers/updating/deadlines/rev5/)).

| Ruleset | What it covers | Adopt by (Rev5) |
| --- | --- | --- |
| Vulnerability Detection and Response (VDR) | Scanning frequency, mitigation deadlines, automation | 7 December 2026 |
| Vulnerability Evaluation and Reporting (VER) | Evaluating and reporting vulnerabilities, accepted vulnerabilities | 7 December 2026 |
| Significant Change Notification (SCN) | How and when changes are notified | 1 January 2027 |
| Incident Evaluation and Communication (IEC) | Reportable incidents and notification deadlines | 1 January 2027 |
| Collaborative Continuous Monitoring (CCM) | Ongoing Certification Reports and Quarterly Reviews | 2 April 2027 |
| Certification Data Sharing (CDS) | Publishing certification data in human- and machine-readable form | 1 August 2027 |

Dates are the "adopt by" column on FedRAMP's Rev5 deadlines page; each ruleset also has a later end of its grace period. FedRAMP 20x has its own pages and dates, so check the one that applies to you.

## FedRAMP ConMon deliverables under the new rules

The wording below is from FedRAMP's Rev5 Class C reference pages; other classes differ in places.

- **Ongoing Certification Report, every 3 months.** "Providers MUST supply an Ongoing Certification Report to all necessary parties every 3 months, covering the entire period since the previous summary" ([CCM, Class C](https://www.fedramp.gov/2026/reference/rev5/c/collaborative-continuous-monitoring/)).
- **Quarterly Review.** Class C providers "MUST host a synchronous Quarterly Review every 3 months" (same page).
- **Vulnerability reporting, at least monthly.** Activity is reported "in a consistent format that is human readable at least monthly" ([VER, Class C](https://www.fedramp.gov/2026/reference/rev5/c/vulnerability-evaluation-and-reporting/)).
- **Accepted vulnerabilities.** A vulnerability that is not or will not be fully mitigated or remediated within 192 days of evaluation is reported as an accepted vulnerability (same page).
- **Significant changes.** Adaptive changes are notified "within 10 business days after finishing adaptive changes", transformative changes are planned ahead, and "Providers SHOULD NOT make formal Significant Change Notifications for routine recurring changes" ([SCN, Class C](https://www.fedramp.gov/2026/reference/rev5/c/significant-change-notification/)).
- **Incidents.** Reportable incidents go to all affected parties on deadlines set by the incident's rating ([IEC, Class C](https://www.fedramp.gov/2026/reference/rev5/c/incident-evaluation-and-communication/)).

## Scanning and remediation

**How often to scan.** Under VDR, resources likely to drift are checked "at least once every 14 days", and others "at least once every month" ([VDR, Class C](https://www.fedramp.gov/2026/reference/rev5/c/vulnerability-detection-and-response/)).

**How fast to fix.** Deadlines are no longer one table by severity. They depend on the vulnerability's impact rating, whether it is likely exploitable and whether it is reachable from the internet; FedRAMP publishes the full table on the VDR page. Separately, "Providers SHOULD remediate Known Exploited Vulnerabilities according to the due dates in the CISA Known Exploited Vulnerabilities Catalog" (same page).

**The old timeframes.** You will still see "30, 90, 180 days" quoted. That comes from the legacy POA&M guide: "FedRAMP requires Critical and High risks to be remediated within 30 days of discovery, Moderate risks within 90 days of discovery, and Low risks within 180 days of discovery" ([legacy POA&M guide](https://www.fedramp.gov/legacy/playbook/csp/authorization/poam/)). It is now reference material for the transition.

## The legacy monthly routine, for reference

Until your system has moved to the new rules, this is the process many teams still run. FedRAMP's legacy overview says "FedRAMP ConMon is based on the continuous monitoring process described in NIST SP 800-137", and "Deliverables and supporting evidence are provided monthly, annually, every three years, and on an as-needed basis". Each month the provider "uploads an up-to-date POA&M and inventory", along with raw vulnerability scan files where agency agreements require them ([legacy ConMon overview](https://www.fedramp.gov/legacy/playbook/csp/continuous-monitoring/overview/)).

| Legacy deliverable | How often |
| --- | --- |
| POA&M | Monthly |
| Inventory | Monthly |
| Vulnerability scans (and raw files where required) | Monthly |
| Annual assessment by a 3PAO | Yearly |
| Significant change requests, deviation requests | As needed |

## How NIST 800-53 CA-7 fits

The control behind ConMon is CA-7, Continuous Monitoring, in NIST SP 800-53 Rev 5. FedRAMP's control guidance for it now points to the new rules: "Follow the FedRAMP Continuous Collaborative Monitoring, Significant Change Notification, Vulnerability Detection and Response, and Vulnerability Evaluation and Reporting rules" ([Rev5 control guidance](https://www.fedramp.gov/2026/reference/rev5-control-guidance/)).

## What a FedRAMP ConMon tool has to produce

FedRAMP names no approved tools. What the rules ask for is output:

- **Automation.** "Providers SHOULD use automated services to improve and streamline vulnerability detection and response" ([VDR](https://www.fedramp.gov/2026/reference/rev5/c/vulnerability-detection-and-response/)).
- **Human- and machine-readable data.** Providers must publish up-to-date information "in both human-readable and JSON formats", and "use automation to ensure information remains consistent" between them ([CDS, Class C](https://www.fedramp.gov/2026/reference/rev5/c/certification-data-sharing/)).
- **OSCAL only where required.** "Comprehensive machine-readable authorization data will only be required for FedRAMP Rev5 Class D (High) certifications" ([notice 0009](https://www.fedramp.gov/notices/0009/)).

In practice no single product covers ConMon. A typical stack has:
- vulnerability scanners for operating systems, databases, web applications and container images
- a cloud configuration tool for the cloud accounts in the boundary
- an inventory
- a tracker for vulnerabilities and their deadlines
- a GRC workspace that assembles the reports

When you compare tools, ask each one for:
1. a sample report in the format you must send
2. its JSON export
3. how it shows the date each finding was detected and evaluated, because the new deadlines run from those dates

## Where Onam fits (that is us)

Onam covers the cloud-configuration part of ConMon. It maps cloud findings to NIST 800-53 Rev 5 and the FedRAMP Moderate and High baselines, re-checks them on every scan, and exports per-control evidence as PDF, CSV, Excel or JSON for your team to put into its reports. Details are on the [FedRAMP ConMon page](/solutions/government).

- **The honest limit:** Onam is not a 3PAO, does not write or submit ConMon deliverables, and does not yet map its output to the Consolidated Rules or the 20x Key Security Indicators. Mapping a baseline is not an authorization, and Onam claims no FedRAMP authorization.

:::faq Frequently asked questions
### What is FedRAMP ConMon?
Continuous monitoring is the work a cloud service provider does after certification to show its controls still hold. FedRAMP's legacy guidance bases it on NIST SP 800-137. In 2026 it is defined by the Consolidated Rules for 2026, mandatory from 1 January 2027.

### What are the FedRAMP ConMon deliverables in 2026?
Under the Consolidated Rules (Rev5 Class C wording): an Ongoing Certification Report every 3 months, a Quarterly Review, human-readable vulnerability reporting at least monthly, significant change notifications on set deadlines, and incident notifications. The legacy monthly POA&M, inventory and scan uploads remain in FedRAMP's legacy documentation for reference during the transition.

### Are the 30/90/180-day remediation timeframes still current?
They come from FedRAMP's legacy POA&M guidance, which is now for reference during the transition. Under the new Vulnerability Detection and Response rules, deadlines depend on impact, likely exploitability and internet reachability, and known exploited vulnerabilities follow the CISA KEV due dates.

### When do the FedRAMP Consolidated Rules for 2026 become mandatory?
On 1 January 2027 for all stakeholders. Each ruleset also has its own adoption date for existing Rev5 certifications, from 7 December 2026 for the vulnerability rules to 1 August 2027 for certification data sharing.

### Is there an official list of FedRAMP ConMon tools?
No. FedRAMP does not endorse tools. The rules ask for automation and for information in human-readable and JSON formats, with comprehensive machine-readable authorization data required only for Rev5 Class D (High).

### Does Onam do FedRAMP ConMon for us?
No. Onam provides the cloud-configuration findings and per-control evidence that go into your reports. It is not a 3PAO and does not submit deliverables.
:::

## Corrections

FedRAMP is changing these rules quickly. Every quotation above was read on fedramp.gov on 28 November 2026; check the linked page before you act on it. If anything here is wrong or out of date, email hello@onamsecurity.com and it will be corrected.

*Read next: [FedRAMP ConMon page](/solutions/government), [compliance frameworks in Onam](/platform/compliance), and [what CSPM is](/learn/cspm).*
`,
  },
  {
    slug: "cyera-vs-prisma-cloud-dspm",
    title: "Cyera vs Prisma Cloud (now Cortex Cloud) for DSPM: a 2026 comparison",
    seoTitle: "Cyera vs Prisma Cloud DSPM (now Cortex Cloud): 2026",
    category: "Buyer's Guide",
    tags: ["dspm","data-security","vendor-list"],
    excerpt: "Cyera vs Prisma Cloud for data security in 2026: Prisma Cloud is now Cortex Cloud. Coverage, classification, deployment and pricing, each quoted from the vendor's own pages.",
    author: "anup-yadav",
    date: "November 28, 2026",
    readTime: "8 min",
    body: `
:::answer
Cyera is a data security company: its DSPM, DLP and identity products sit on one platform, and it scans cloud, SaaS, DBaaS and on-premises stores. Prisma Cloud's DSPM is now Cortex Cloud DSPM, part of Palo Alto Networks' Cortex Data Security alongside AI-SPM, access governance and data detection and response. Choose Cyera for a data-first platform, and Cortex Cloud if you are standardised on Palo Alto.
:::

*Every statement about Cyera and Palo Alto Networks below is quoted from the vendor's own page, read on 28 November 2026. Onam sells a cloud security platform with a DSPM engine; where we describe it, it is labelled. We have not tested either product.*

## First: Prisma Cloud is now Cortex Cloud

If your shortlist says "Prisma Cloud DSPM", check the product name on the quote. In February 2025 Palo Alto Networks announced that "Prisma Cloud is merged with Cortex CDR to form Cortex Cloud", calling it "the next version of Prisma Cloud", and said "Existing Prisma Cloud customers will experience a seamless upgrade to Cortex Cloud" ([Palo Alto Networks press release](https://www.paloaltonetworks.com/company/press/2025/palo-alto-networks-introduces-cortex-cloud--the-future-of-real-time-cloud-security)).

The data security product is now described as "Cortex® Cloud DSPM", which "delivers a unified approach to data security" ([datasheet](https://www.paloaltonetworks.com/resources/datasheets/data-security-posture-management)). Palo Alto's documentation calls the wider product "Cortex Data Security", with four modules: Data Security Posture Management (DSPM), AI Security Posture Management (AI-SPM), Data Access Governance (DAG) and Data Detection and Response (DDR) ([Cortex Data Security docs](https://cortex-docs.paloaltonetworks.com/data-security-documentation)).

## Cyera vs Cortex Cloud DSPM at a glance

| Question | Cyera (cyera.com, 28 Nov 2026) | Cortex Cloud DSPM (paloaltonetworks.com, 28 Nov 2026) |
| --- | --- | --- |
| What it is | A data security platform: DSPM, DLP, AI security and identity | One module of Cortex Data Security inside the Cortex Cloud platform |
| Where it looks | "cloud, SaaS, DBaaS, and on-prem data stores" | "across clouds, SaaS, on-prem and AI deployments" |
| How it classifies | "an AI-native classifier ... with zero tuning" | "AI-powered data classification" |
| Where scanning runs | SaaS, or "entirely within your cloud or on-prem environments" | Cloud Scan in Palo Alto's managed environment, or Outpost Scan on infrastructure you host |
| What else is on the platform | DLP, AI security, agent and machine identity | AI-SPM, data access governance, data detection and response, and the rest of Cortex Cloud |
| Pricing | "Get a custom quote" | "licensed on a workload basis"; no public prices |

## Cyera, in its own words

**What it is.** "Cyera DSPM gives organizations a precise understanding of their sensitive and proprietary data", and the platform says it can "Take consistent actions on data that you trust over cloud, SaaS, DBaaS, and on-prem data stores" ([cyera.com/platform/dspm](https://www.cyera.com/platform/dspm)).

**How it finds and classifies data.** "Using an agentless architecture", and "Cyera uses an AI-native classifier that adapts to your environment and classifies data automatically, with zero tuning" (same page).

**Where it runs.** "Cyera can be deployed entirely within your cloud or on-prem environments", and "Cyera also offers a secure SaaS deployment" (same page). Its FAQ describes "an outpost model that ensures all of Cyera's data scanning activities occur inside of your account", and says "In both models, only metadata is sent to the Cyera Data Insights (SaaS) Service" ([cyera.com/contact-us](https://www.cyera.com/contact-us)).

**Beyond DSPM.** Cyera has been building a wider platform through acquisitions. Its press release on Oasis Security says "The acquisition, valued at $1 billion," and that Oasis "will operate as Cyera Identity, the dedicated identity pillar within Cyera's platform" ([Cyera press release](https://www.cyera.com/press-releases/cyera-completes-acquisition-of-oasis-security)).

**Pricing.** "Get a custom quote", with "two comprehensive plans for DSPM and DLP" ([cyera.com/pricing](https://www.cyera.com/pricing)).

- **Best fit, in our view:** teams that want data security as its own platform, with DSPM and DLP from one vendor, across SaaS and on-premises stores as well as cloud.
- **Ask them:** which of your stores are scanned in the outpost model and which in SaaS, and what "only metadata" includes.

## Cortex Cloud DSPM (formerly Prisma Cloud), in Palo Alto's words

**What it is.** Cortex Data Security "helps you discover, classify, protect, and govern your data across multi-cloud environments" ([supported assets](https://cortex-docs.paloaltonetworks.com/data-security-documentation/data-security/supported-assets-in-cortex-data-security)). The product page offers "visibility into data risk and exposure across clouds, SaaS, on-prem and AI deployments", and says you can "Map who has access to sensitive data through complex IAM policies and cross-account permissions" ([Cortex Cloud DSPM](https://www.paloaltonetworks.com/cortex/cloud/data-security-posture-management)).

**Coverage.** The supported-assets page lists AWS, Azure and Google Cloud stores alongside OCI, Snowflake and Google Workspace among others; read it against your own estate before a POC.

**Where scanning runs.** With Cloud Scan, "Palo Alto Networks performs scanning in its own managed environment". With Outpost Scan, "Scanning runs on infrastructure you host, for data-residency or compliance requirements". "On-premises sources connect through a Broker VM" ([Cortex Data Security docs](https://cortex-docs.paloaltonetworks.com/data-security-documentation)).

**Pricing.** "Cortex Data Security is licensed on a workload basis rather than per endpoint or agent" ([licences](https://cortex-docs.paloaltonetworks.com/data-security-documentation/get-started-with-cortex-data-security/understand-cortex-data-security-licenses)), and "Cortex Data Security is included with your Cloud Runtime Security license" ([what is Cortex Data Security](https://cortex-docs.paloaltonetworks.com/cortex-cloud-runtime-security/cortex-data-security/what-is-cortex-cloud-data-security)). We found no public price list.

- **Best fit, in our view:** estates standardised on Palo Alto, especially existing Prisma Cloud customers, where data security comes with a licence they already hold.
- **Ask them:** whether your licence includes the data security modules you need, and which of your stores need Outpost Scan.

## How to choose between Cyera and Cortex Cloud

- **You already run Prisma Cloud or Cortex Cloud.** Check what your Cloud Runtime Security licence includes before buying a second tool.
- **Data security is its own budget and team.** Cyera is built as a data security platform, with DLP from the same vendor.
- **Data residency matters.** Both describe scanning inside infrastructure you control (Cyera's outpost model, Cortex Outpost Scan). Ask each what leaves your environment.
- **SaaS and on-premises stores matter as much as cloud.** Both list them; compare the exact stores against your inventory.
- **Run both on the same data.** Point each at the same buckets and databases, with known test data planted, and compare what each finds and labels.

## Where Onam fits (that is us)

Onam is not a dedicated data security platform. Its DSPM engine is part of a cloud security platform, and its case is different: data exposure joined to identity, network and attack paths on one graph, so a sensitive store is the end point of an attack path rather than a separate list.

By default, Onam labels data from metadata. Where you deploy Onam's DSPM scanner in your own cloud account (AWS: S3 and RDS/Aurora snapshots; Azure: Blob Storage, Files and Azure SQL; Google Cloud: Cloud Storage, BigQuery and Cloud SQL) or the on-prem collector (SMB and NTFS file shares, NetApp and FSx), it also reads samples of files and rows and classifies their contents with country-specific detectors. Each store shows the principals seen accessing it in the last 30 days.

- **The honest gap:** Onam's content classification covers those selected stores through a scanner you deploy, and Onam has no DLP. If classification across every SaaS and data service is the main requirement, that is Cyera's and Palo Alto's design, not ours. More detail is on [Onam vs Cyera](/compare/onam-vs-cyera).

${ONAM_PRICES}

:::faq Frequently asked questions
### Is Prisma Cloud DSPM still available?
Palo Alto Networks merged Prisma Cloud with Cortex CDR to form Cortex Cloud in February 2025, and says existing Prisma Cloud customers get a seamless upgrade. Data security is now Cortex Cloud DSPM, one module of Cortex Data Security.

### What is the difference between Cyera and Prisma Cloud?
Cyera is a data security platform (DSPM, DLP, AI security and identity). Prisma Cloud, now Cortex Cloud, is a cloud security platform in which DSPM is one module of Cortex Data Security. Both describe AI-based classification and scanning inside infrastructure you control.

### Is Cyera agentless?
Cyera's DSPM page says it uses "an agentless architecture", and its FAQ describes a SaaS service and an outpost model in which scanning happens inside your account.

### Does Cyera publish its pricing?
No. Cyera's pricing page says "Get a custom quote" and mentions two plans for DSPM and DLP.

### How is Cortex Cloud data security licensed?
Palo Alto's documentation says Cortex Data Security is licensed on a workload basis and is included with the Cloud Runtime Security licence. No public prices are listed.
:::

## Corrections

Every Cyera and Palo Alto Networks statement above was read on the vendor's own page on 28 November 2026. Products change quickly, so check the source before you buy. If anything is wrong or out of date, including anything about us, email hello@onamsecurity.com and it will be corrected.

*Read next: [Onam vs Cyera](/compare/onam-vs-cyera), [Prisma Cloud alternatives](/resources/blog/prisma-cloud-alternatives), [DSPM implementation checklist](/resources/blog/dspm-implementation-checklist), and [what DSPM is](/learn/dspm).*
`,
  },
  {
    slug: "cyera-competitors-dspm",
    title: "Cyera competitors and alternatives for DSPM in 2026, in their own words",
    seoTitle: "Cyera Competitors and Alternatives for DSPM (2026)",
    category: "Buyer's Guide",
    tags: ["dspm","data-security","vendor-list"],
    excerpt: "Cyera competitors for data security posture management in 2026: Cortex Cloud, Varonis, Sentra, Wiz, Purview and more, each quoted from its own site.",
    author: "anup-yadav",
    date: "November 28, 2026",
    readTime: "10 min",
    body: `
:::answer
Cyera competitors in DSPM include data security platforms (Varonis, Sentra, Securiti, Concentric AI, Symmetry Systems, Proofpoint DSPM, BigID) and cloud or productivity platforms with a DSPM module (Palo Alto's Cortex Cloud, Wiz, Microsoft Purview). They differ most on where scanning runs, which stores they cover, and how they price.
:::

*Every statement about a vendor below is quoted from that vendor's own website, read on 28 November 2026, with the page linked. We have not tested these products. Onam sells a cloud security platform with a DSPM engine; where we describe it, it is labelled.*

## Cyera competitors at a glance

| Vendor | What it is, in its words | Where it looks | Where scanning runs | Pricing |
| --- | --- | --- | --- | --- |
| Cyera | "DSPM gives organizations a precise understanding of their sensitive and proprietary data" | "cloud, SaaS, DBaaS, and on-prem data stores" | SaaS, or "entirely within your cloud or on-prem environments" | "Get a custom quote" |
| Cortex Cloud DSPM (Palo Alto, formerly Prisma Cloud) | one module of Cortex Data Security | "across clouds, SaaS, on-prem and AI deployments" | Cloud Scan in Palo Alto's environment, or Outpost Scan you host | "licensed on a workload basis" |
| Varonis | DSPM inside the Varonis Data Security Platform | "across the cloud and behind your firewall" | "No agents or infrastructure to roll out" | no pricing page found |
| Sentra | "the agentic data security platform" | "cloud, SaaS, on-prem and AI services" | "Inside your own cloud account" | "based on the volume of data stored" |
| Securiti (now part of Veeam) | DSPM on the "DataAI Command Platform" | "hybrid multicloud to SaaS" | not stated on the pages we read | "Get a Personalized Quote" |
| Microsoft Purview DSPM | "discover, protect, and investigate sensitive data risks" | Microsoft 365, Azure, Fabric; others through partners | in the Microsoft Purview portal | per-user licence plus pay-as-you-go |
| Wiz DSPM | DSPM on the Wiz cloud security platform | "code, IaaS, PaaS, DBaaS, and AI" | "agentless" | custom quote |
| Concentric AI | Semantic Intelligence | "cloud, on-premises, SaaS applications, databases, file systems" | "100% SaaS-based", on-prem "using a virtual proxy" | "priced by the amount of data scanned" |
| Symmetry Systems (Zscaler to acquire) | "One DSPM and DDR platform" | "cloud, SaaS, and on-premises" | "five deployment models" | no pricing page found |
| Proofpoint DSPM (formerly Normalyze) | DSPM in Proofpoint's data and AI security system | "SaaS, cloud, and on-premises environments" | in place, per the 2024 acquisition release | no pricing page found |

## How to choose a Cyera alternative

- **Data residency.** Ask each vendor where classification runs and what leaves your environment. Sentra, Symmetry Systems and Cyera all describe scanning inside your own account; Concentric AI describes a SaaS service.
- **Which stores you need.** Compare each vendor's list against your own inventory: cloud object storage and databases, SaaS apps, file shares, data warehouses and AI services.
- **Data security platform or one module.** Varonis, Sentra, Securiti, Concentric AI, Symmetry Systems and Proofpoint sell data security as the product. Cortex Cloud, Wiz and Purview add DSPM to a wider platform you may already license.
- **What happens after a finding.** Some vendors list DLP, access governance, remediation or data detection and response on the same platform. Decide which of those you want from one vendor.
- **How the price is counted.** The unit can be data volume, workloads, users or a quote; each vendor's section below quotes its own page where we found one. The unit changes what a large data estate costs.
- **Run a proof of concept on the same data.** Plant known test records in a few stores and compare what each tool finds and labels.

## Cyera, in its own words

"Cyera DSPM gives organizations a precise understanding of their sensitive and proprietary data", across "cloud, SaaS, DBaaS, and on-prem data stores", using "an AI-native classifier that adapts to your environment and classifies data automatically, with zero tuning" ([cyera.com/platform/dspm](https://www.cyera.com/platform/dspm)). "Cyera can be deployed entirely within your cloud or on-prem environments", and "Cyera also offers a secure SaaS deployment" (same page). Pricing: "Get a custom quote" ([cyera.com/pricing](https://www.cyera.com/pricing)). For a side-by-side with Palo Alto, see [Cyera vs Prisma Cloud](/resources/blog/cyera-vs-prisma-cloud-dspm).

## Cortex Cloud DSPM (formerly Prisma Cloud DSPM)

Palo Alto Networks says Cortex Data Security "helps you discover, classify, protect, and govern your data across multi-cloud environments" ([Cortex docs](https://cortex-docs.paloaltonetworks.com/data-security-documentation/data-security/supported-assets-in-cortex-data-security)). With Cloud Scan, "Palo Alto Networks performs scanning in its own managed environment"; with Outpost Scan, "Scanning runs on infrastructure you host" ([Cortex Data Security docs](https://cortex-docs.paloaltonetworks.com/data-security-documentation)). "Cortex Data Security is licensed on a workload basis rather than per endpoint or agent" ([licences](https://cortex-docs.paloaltonetworks.com/data-security-documentation/get-started-with-cortex-data-security/understand-cortex-data-security-licenses)).

- **Consider it if:** you already run Prisma Cloud or Cortex Cloud and want data security under the same licence.

## Varonis

Varonis does not have a separate DSPM product page; DSPM sits in its Data Security Platform, under the heading "Go beyond DSPM". "Varonis finds and prioritizes posture risks, compliance gaps, and toxic combinations by severity", and the platform "covers core data security functionality (find, fix, alert). This includes data discovery & classification, data access governance, event monitoring, threat detection & response, and automated remediation" ([varonis.com](https://www.varonis.com/platform/data-security-platform)). It says it protects data "across the cloud and behind your firewall" ([coverage](https://www.varonis.com/platform/coverage)), with "No agents or infrastructure to roll out" (platform page).

- **Consider it if:** on-premises file shares and access governance matter as much as cloud stores.

## Sentra

"Sentra is the agentic data security platform", used to "find, classify and govern sensitive data across cloud storage, SaaS, databases, data warehouses, on-prem systems and AI environments" ([sentra.io/product](https://sentra.io/product)). On deployment: "Inside your own cloud account. Sentra launches short-lived, read-only scanners in the same region as your data. Classification runs on the scanner, in memory. Only metadata returns to the Sentra platform" (same page). On price: "Generally, Sentra licenses are based on the volume of data stored (data at-rest)" ([sentra.io/pricing](https://sentra.io/pricing)).

- **Consider it if:** you want classification to run in your own account and a price tied to data volume.

## Securiti (now part of Veeam)

Securiti's DSPM page says it helps "Secure sensitive data everywhere from hybrid multicloud to SaaS" and to "Automatically discover cloud-native, shadow, and dark data assets across multiple clouds" ([securiti.ai/dspm](https://securiti.ai/dspm/)). The same page notes the ownership change: "Following Veeam’s acquisition of Securiti". Its pricing page says "Our platform lets you procure modules based on use cases that fit your unique needs" and "Get a Personalized Quote" ([securiti.ai/pricing](https://securiti.ai/pricing/)).

- **Consider it if:** privacy, governance and compliance teams will share the tool with security.

## Microsoft Purview DSPM

"Microsoft Purview Data Security Posture Management (DSPM) helps organizations discover, protect, and investigate sensitive data risks across their digital estate", across "Microsoft 365, Azure, Fabric, and integrated third-party SaaS platforms" ([Microsoft Learn](https://learn.microsoft.com/en-us/purview/data-security-posture-management-learn-about)). The same page says "Microsoft locations currently include Microsoft 365 only. Non-Microsoft locations are made possible by integration with partner solutions", and names Cyera among those partners. Billing is a "Per-user license for Microsoft 365 and Windows/macOS endpoint sources" and a "Pay-as-you-go model for non-Microsoft 365 data sources" ([billing models](https://learn.microsoft.com/en-us/purview/purview-billing-models)).

- **Consider it if:** most of your sensitive data is in Microsoft 365 and you already hold E5-level licences.

## Wiz DSPM

Wiz says its DSPM will "Continuously discover and classify sensitive data, detect data risks and attack paths with context", with "Continuous agentless discovery of your sensitive data in code, IaaS, PaaS, DBaaS, and AI against built-in and custom classifiers" ([wiz.io/solutions/dspm](https://www.wiz.io/solutions/dspm)). Its pricing page asks you to request a custom quote ([wiz.io/pricing](https://www.wiz.io/pricing)).

- **Consider it if:** you already use Wiz for cloud security and want data findings in the same graph.

## Concentric AI

Concentric AI says it can "Discover structured and unstructured data across cloud, on-premises, SaaS applications, databases, file systems, and AI environments", and that it "scans the full dataset rather than relying on sampling" ([concentric.ai DSPM](https://concentric.ai/platform/data-security-posture-management/)). "Semantic Intelligence is 100% SaaS-based", connecting to cloud repositories "via API" and to on-prem repositories "using a virtual proxy". "Semantic Intelligence is priced by the amount of data scanned" ([concentric.ai/platform](https://concentric.ai/platform/)).

- **Consider it if:** you want a SaaS service with remediation in the same product.

## Symmetry Systems (Zscaler to acquire)

Symmetry's homepage carries the heading "Zscaler to acquire Symmetry Systems" ([symmetry-systems.com](https://www.symmetry-systems.com/)). Symmetry DataGuard is "One DSPM and DDR platform", and the company offers "five deployment models — from fully managed SaaS to fully air-gapped", including a "Symmetry-managed control plane with classification compute running inside your VPC" ([product](https://www.symmetry-systems.com/product/)).

- **Consider it if:** you need a strict deployment boundary, up to air-gapped. Ask how the Zscaler deal changes the roadmap.

## Proofpoint DSPM (formerly Normalyze)

Normalyze's site now redirects to a Proofpoint page titled "Normalyze is Now Proofpoint" ([proofpoint.com](https://www.proofpoint.com/us/normalyze-is-now-proofpoint)). "Proofpoint DSPM identifies sensitive data across SaaS, cloud, and on-premises environments using AI classification", and "shares data classification, risk context, and agentic remediation operations with Proofpoint DLP, Insider Threat Management, and AI Security" ([Proofpoint DSPM](https://www.proofpoint.com/us/products/data-security-posture-management)).

- **Consider it if:** you already use Proofpoint for email security, DLP or insider risk.

## Also worth a look

**BigID** and **Rubrik DSPM** (formerly Laminar) are also Cyera alternatives. We could not open their pages to quote them on 28 November 2026, so they are not described here; read [bigid.com](https://bigid.com/data-security-posture-management/) and [rubrik.com](https://www.rubrik.com/products/dspm) directly.

## Where Onam fits (that is us)

Onam is not a dedicated data security platform. Its DSPM engine is part of a cloud security platform: data exposure sits on one graph with identity, network and attack paths, so a sensitive store is the end of an attack path rather than a separate list.

By default, Onam labels data from metadata. Where you deploy Onam's DSPM scanner in your own cloud account (AWS: S3 and RDS/Aurora snapshots; Azure: Blob Storage, Files and Azure SQL; Google Cloud: Cloud Storage, BigQuery and Cloud SQL) or the on-prem collector (SMB and NTFS file shares, NetApp and FSx), it also reads samples of files and rows and classifies their contents. Each store shows the principals seen accessing it in the last 30 days.

- **The honest gap:** Onam follows the data copies the cloud records (replication, backup, ETL and export hops), but copies made by scripts are not visible today. If you need DLP or classification across every SaaS app, a dedicated data security platform above is the better fit. More detail is on [Onam vs Cyera](/compare/onam-vs-cyera).

${ONAM_PRICES}

:::faq Frequently asked questions
### Who are Cyera's main competitors?
Data security platforms such as Varonis, Sentra, Securiti, Concentric AI, Symmetry Systems, Proofpoint DSPM and BigID, and cloud or productivity platforms with a DSPM module: Palo Alto's Cortex Cloud, Wiz and Microsoft Purview.

### Which Cyera alternatives scan inside my own cloud account?
On their own pages, Cyera describes deployment "entirely within your cloud or on-prem environments", Sentra launches "read-only scanners" inside your account, Symmetry offers classification "running inside your VPC", and Palo Alto offers Outpost Scan on infrastructure you host.

### Do Cyera competitors publish prices?
Mostly no. Cyera, Securiti and Wiz ask for a quote. Sentra prices on data volume and Concentric AI on data scanned, without published figures. Microsoft publishes its Purview billing models.

### Is Prisma Cloud DSPM still a Cyera competitor?
Yes, under a new name: Prisma Cloud is now part of Cortex Cloud, and its data security module is Cortex Cloud DSPM.

### Which DSPM vendors have changed owners recently?
On their own sites: Securiti refers to "Veeam’s acquisition of Securiti", Symmetry Systems shows "Zscaler to acquire Symmetry Systems", and Normalyze is now Proofpoint DSPM.
:::

## Corrections

Every vendor statement above was read on the vendor's own page on 28 November 2026. Products and owners change quickly, so check the source before you buy. If anything is wrong or out of date, including anything about us, email hello@onamsecurity.com and it will be corrected.

*Read next: [Cyera vs Prisma Cloud](/resources/blog/cyera-vs-prisma-cloud-dspm), [Onam vs Cyera](/compare/onam-vs-cyera), [DSPM implementation checklist](/resources/blog/dspm-implementation-checklist), and [what DSPM is](/learn/dspm).*
`,
  },
  {
    slug: "aws-security-hub-what-would-onam-add",
    title: "I already have AWS Security Hub. What would Onam add?",
    category: "CSPM",
    tags: ["cspm","aws","security-hub","multicloud"],
    excerpt: "Keep Security Hub. What it already does (exposure findings, attack path graph, unused access, Azure and Google Cloud CSPM), per AWS's own docs, and the lanes Onam adds.",
    author: "anup-yadav",
    date: "November 27, 2026",
    readTime: "7 min",
    body: `
:::answer
Keep Security Hub. It correlates AWS's own detectors (Security Hub CSPM, Inspector, GuardDuty, Macie and IAM Access Analyzer) into exposure findings, and its CSPM also checks Azure and Google Cloud. Onam adds what sits outside that set: OCI, Alibaba Cloud and IBM Cloud posture, in-cluster Kubernetes, nine SaaS platforms, your source code, and AI workloads, in one place.
:::

*Checked against Onam's product facts and AWS's documentation on 27 November 2026. Onam sells a cloud security platform; where we describe it, it is labelled.*

## What does Security Hub already do for us?

More than many people assume. Credit it before deciding anything.

- **Correlation into exposure findings.** AWS says Security Hub "correlates findings from Security Hub CSPM control checks, Amazon Inspector, and other AWS services to detect exposures associated with AWS resources". The signals include GuardDuty threats, Inspector vulnerabilities, CSPM misconfigurations and Macie sensitive data. ([What is Security Hub](https://docs.aws.amazon.com/securityhub/latest/userguide/what-is-securityhub-v2.html); [Exposure findings](https://docs.aws.amazon.com/securityhub/latest/userguide/exposure-findings.html))
- **A potential attack path graph.** It shows "the primary resource where the exposure was generated, the network path (if applicable), and the downstream resources that an attacker could reach by escalating permissions". It is available "only in the Security Hub console". ([Attack path graph](https://docs.aws.amazon.com/securityhub/latest/userguide/potential-attack-path-graph.html))
- **Unused access.** It identifies "IAM roles, users, access keys, and permissions that have not been used within a 90-day lookback period", and can generate "a scoped-down replacement policy". ([What is Security Hub](https://docs.aws.amazon.com/securityhub/latest/userguide/what-is-securityhub-v2.html))
- **Azure and Google Cloud posture.** Security Hub CSPM integrates with Azure (CIS Azure Foundations v4.0 and Azure Foundational Best Practices, "122 controls across both standards") and Google Cloud (CIS GCP Foundation v4.0.0, "69 controls"). Each gets its own security score. AWS's pricing page says Essentials "includes multicloud (Microsoft Azure and Google Cloud Platform (GCP)) coverage". ([Azure](https://docs.aws.amazon.com/securityhub/latest/userguide/securityhub-azure.html); [GCP](https://docs.aws.amazon.com/securityhub/latest/userguide/securityhub-gcp.html); [Pricing](https://aws.amazon.com/security-hub/pricing/))

So "Security Hub is AWS-only" is no longer true. If your estate is AWS, Azure and Google Cloud and nothing else, much of what you need is already in the account. Say so to your team before anyone buys anything.

## So where would Onam add something?

In the places the Security Hub pages we read do not describe:

1. **Clouds beyond the big three.** Onam's posture rules cover seven clouds: AWS, Azure, Google Cloud, OCI, Alibaba Cloud, IBM Cloud and Kubernetes. That is 12,912 rule definitions in all, including 2,275 for OCI, 1,785 for Alibaba Cloud and 665 for IBM Cloud. These are rule definitions, and not every definition is a working check yet.
2. **Inside your Kubernetes clusters.** Onam reads cluster workloads, RBAC and exposure, with 1,023 Kubernetes rule definitions (not every definition is a working check yet). Shadow-admin detection covers Kubernetes \`bind\`, \`escalate\` and \`impersonate\`, as well as AWS, Azure and Google Cloud.
3. **SaaS.** Onam runs posture checks on nine platforms: M365, SharePoint, Google Workspace, GitHub, GitLab, Bitbucket Cloud, Snowflake, Dynamics 365 and Okta. It also links one person's accounts across Google Workspace, Microsoft 365/Entra, AWS, Azure, Google Cloud, Kubernetes and OCI, so you can see who is admin in several places at once.
4. **Your source code.** Onam scans 13 languages with 835 rules it wrote itself. A code finding links to the cloud workload or image built from it, with the method and confidence shown. AWS sells Lambda code scanning as a Security Hub add-on ([Pricing](https://aws.amazon.com/security-hub/pricing/)). Compare the two on scope, not on name.
5. **AI workloads.** Onam covers cloud AI services on AWS (SageMaker and Bedrock knowledge bases), Azure (Azure AI services including Azure OpenAI, and Azure Machine Learning) and Google Cloud (Vertex AI). It finds self-hosted model servers on Kubernetes and checks whether they are exposed. Guardrail checks show whether a provider guardrail is in place.
6. **Longer identity chains.** On AWS, Onam follows assume-role chains up to 12 hops. On Google Cloud, it follows service-account impersonation chains up to 4 hops.
7. **Compliance breadth.** Onam has 144 compliance frameworks: 119 with automated checks and 25 attestation-only. Security Hub CSPM lists FSBP, CIS, PCI DSS and NIST among its standards ([Security Hub CSPM](https://docs.aws.amazon.com/securityhub/latest/userguide/what-is-securityhub.html)).

## Side by side

| Question | AWS Security Hub (AWS docs, 27 Nov 2026) | Onam (product facts, 27 Nov 2026) | Verdict |
|---|---|---|---|
| Correlates misconfigurations, vulnerabilities, threats and sensitive data? | Yes, for AWS resources, through exposure findings | Yes, across its own engines; each finding gets a loss estimate for ranking | Same |
| Azure and Google Cloud posture | Yes: 122 Azure controls, 69 GCP controls | Yes | Same |
| OCI, Alibaba Cloud, IBM Cloud posture | Not described on the pages we read | Yes | Different |
| Unused access | 90-day lookback, with scoped-down policy recommendations | AWS and Google Cloud, from audit logs over a 30-day window | Same; Security Hub also writes the replacement policy |
| SaaS posture | Not described on the pages we read | 9 platforms | Different |
| Source code to cloud | Lambda code scanning add-on | Static analysis in 13 languages, linked to the workload | Different |
| AI inventory | Not described on the pages we read | AWS, Azure, Google Cloud and self-hosted Kubernetes | Different |
| Threat detection | GuardDuty | Reads audit logs and matches threat intelligence; reads GuardDuty findings from your S3 export | Different approach |
| Automated response | Automation rules and EventBridge | Guidance only | **Onam does not** |
| Pricing unit | Per resource unit; AWS's worked examples use $3.75 a unit a month | $20 a unit a month (Complete) or $14 (Posture), minimum 25 units, counted by resource type | Units differ |

## Do I have to choose?

No. Onam's posture scanning connects through read-only cloud roles, and agentless workload scanning runs inside your account. Nothing in Security Hub has to be switched off. Many teams will keep Security Hub for AWS-native correlation and automation, and add a second tool only for the lanes it does not cover.

**Is it worth paying for both?** Price it on your own inventory. The two products count units differently, so a per-unit headline price tells you little. Onam's free plan (up to 25 units, API-based scanning only) is one way to compare on a real account without a purchase.

## What would make Onam the wrong choice?

The honest limit: **Onam does not act for you.** Response is guidance only. Onam does not quarantine roles, revoke sessions or block IP addresses. If automated containment is the reason you run Security Hub with EventBridge, keep doing that.

:::ledger
yes: What Onam adds
no: What Onam does not do
+ OCI, Alibaba Cloud and IBM Cloud posture rule definitions
+ In-cluster Kubernetes posture and RBAC escalation checks
+ Posture checks on nine SaaS platforms, and one person's accounts linked across platforms
+ Code findings linked to the workload built from them
+ AI inventory on AWS, Azure, Google Cloud and self-hosted Kubernetes, and exposure checks on self-hosted AI
- Does not take containment actions (quarantine, revoke, block); response is guidance
- Does not read GuardDuty from the API by default; it reads your S3 export
- Does not turn logging on for you
- Does not put AI services on attack paths yet
- Does not cover AI services on OCI, Alibaba Cloud or IBM Cloud
:::

:::faq Frequently asked questions
### Does Onam replace AWS Security Hub?
It does not have to. Security Hub correlates AWS's own services, and its CSPM now covers Azure and Google Cloud. Onam adds OCI, Alibaba Cloud, IBM Cloud, in-cluster Kubernetes, SaaS, code and AI workloads. Many teams run both.

### Does AWS Security Hub cover Azure and Google Cloud?
Yes. AWS documents Security Hub CSPM integrations for Microsoft Azure (CIS Azure Foundations v4.0 and Azure Foundational Best Practices, 122 controls) and Google Cloud (CIS GCP Foundation v4.0.0, 69 controls), each with its own security score (AWS docs, accessed 27 November 2026).

### Can I run Onam and Security Hub on the same accounts?
Yes. Onam's posture scanning connects through read-only cloud roles, and its agentless workload scanning runs inside your account. You do not need to change Security Hub.

### Is Onam cheaper than Security Hub?
The units differ. AWS prices Security Hub per resource unit, and its worked examples use $3.75 a month. Onam is $20 a unit a month for Complete or $14 for Posture, with a 25-unit minimum and its own unit definitions. Price both on your inventory.

### Does Onam take automatic action like EventBridge rules?
No. Onam's response is guidance only. It does not quarantine roles, revoke sessions or block IP addresses.
:::

:::next Read next
### Which five AWS misconfigurations should we check first? | /resources/blog/aws-misconfigurations-first-scan
Five read-only AWS CLI checks with their fixes.
### We run GuardDuty. What would we still miss? | /resources/blog/cdr-behavioral-threat-detection
The logs to switch on, and one attack traced from a log line to an incident.
:::
`,
  },
  {
    slug: "cspm-tools-public-pricing",
    title: "Which CSPM tools have public pricing? 2026 list with sources",
    category: "Buyer's Guide",
    tags: ["pricing","cspm","free-plan"],
    excerpt: "CSPM and CNAPP tools that publish prices in 2026: AWS, Google, Microsoft, Prowler, Cloudanix, Plerion, Aikido, Onam. Each quoted from its own page, with dates.",
    author: "anup-yadav",
    date: "November 23, 2026",
    updated: "November 27, 2026",
    readTime: "11 min",
    body: `
*Updated 27 November 2026: Onam now has a free plan, and AWS's pricing page now says Security Hub Essentials includes Azure and Google Cloud coverage. Both are reflected below. Onam sells a cloud security platform and is on this list; where we mention it, it is labelled.*

## The short answer

As of 23 November 2026, these cloud security posture management (CSPM) and CNAPP tools publish prices on a public page: **AWS Security Hub**, **Google Security Command Center**, **Microsoft Defender for Cloud**, **Prowler**, **Cloudanix**, **Plerion**, **Aikido** and **Onam Security**. Upwind lists per-resource prices through the AWS Security Hub Extended plan. Free options include Microsoft's Foundational CSPM, Google's Standard tier, Prowler's open-source scanner and Aikido's free Developer plan.

Wiz, Palo Alto Networks Cortex Cloud, CrowdStrike Falcon Cloud Security, Sysdig, Tenable Cloud Security and Fortinet's Lacework FortiCNAPP price by quote. We could not verify how Orca prices (see below). Selling by quote is a normal way to sell enterprise software, and it says nothing about the products themselves.

If you would rather see findings from your own account before reading further, Onam's [free plan](/start-free?from=/resources/blog/cspm-tools-public-pricing) covers up to 25 units with no card.

## CSPM public pricing at a glance

Every cell is what the vendor's own page said on the date shown. Prices are in US dollars and before tax.

| Vendor | Public price? | Pricing unit | Free tier | Source + date |
| --- | --- | --- | --- | --- |
| AWS Security Hub | Yes. Essentials $3.75 per resource unit a month (US East); Security Hub CSPM $0.0010 per check for the first 100,000 checks a month | Resource unit (Essentials); security checks, finding ingestions and rule evaluations (CSPM) | 30-day free trial | aws.amazon.com/security-hub/pricing and /security-hub/cspm/pricing, 23 Nov 2026 |
| Aikido | Yes, plans listed by monthly fee | Monthly fee that includes 10 users and rises with users | Developer plan, $0 "free forever", includes CSPM for 1 cloud account | aikido.dev/pricing, 23 Nov 2026 |
| Cloudanix | Yes. $3.49 per monitored asset a month (posture); $14.99 per workload a month (runtime) | Monitored asset; workload | "First month on us" | cloudanix.com/pricing, 23 Nov 2026 |
| Google Security Command Center | Yes. Premium pay-as-you-go from $0.0071 per Compute Engine hour; Premium subscription from $15,000 a year | Cloud usage (pay-as-you-go) or share of cloud spend (subscription) | Standard tier, "Free of charge" | cloud.google.com/security-command-center/pricing, 23 Nov 2026 |
| Microsoft Defender for Cloud | Yes. Defender CSPM about $5 per billable resource a month | Billable resource (servers, storage accounts, databases, serverless) | Foundational CSPM, free | azure.microsoft.com Defender for Cloud pricing and Azure Retail Prices API, 23 Nov 2026 |
| Plerion | Yes, a fixed monthly bill set by your cloud spend band | Your monthly cloud bill | Free trial; 30-day trial on AWS Marketplace | plerion.com/pricing, 23 Nov 2026 |
| Prowler | Yes. $79 per cloud account a month billed annually, $99 monthly | Cloud account | Open source, free under Apache-2.0; 7-day trial of Prowler Cloud | prowler.com/pricing, 23 Nov 2026 |
| Upwind | Yes, through AWS. $3.75 per resource a month (Cloud Security) | Resource | Not stated on the page we read | aws.amazon.com/security-hub/pricing (Extended plan), 23 Nov 2026 |
| Onam Security (us) | Yes. $20 per unit a month (Complete); $14 (Posture); $39 per active developer (code security) | Unit, counted by resource type; minimum 25 units | Free plan up to 25 units (API-based scanning only); free one-time audit scan | onamsecurity.com/pricing, 27 Nov 2026 |
| Wiz | Quote only | Not published | Not stated | wiz.io/pricing, 23 Nov 2026 |
| Sysdig | Quote only | Hosts ("compute instances for CSPM") | Not stated | sysdig.com/pricing, 23 Nov 2026 |
| Tenable Cloud Security | Quote only | Not published | Not stated | tenable.com/buy, 23 Nov 2026 |
| CrowdStrike Falcon Cloud Security | Quote only | Not published | Not stated | crowdstrike.com/en-us/pricing, 23 Nov 2026 |
| Cortex Cloud (Palo Alto Networks) | Quote only | Not published | Not stated | paloaltonetworks.com/cortex/cloud, 23 Nov 2026 |
| Lacework FortiCNAPP (Fortinet) | Quote only | Not published | Not stated | fortinet.com/products/forticnapp, 23 Nov 2026 |
| Orca Security | Not verified | Not verified | Not verified | Pricing page did not open, 23 Nov 2026 |

## How this list was built

- We opened each vendor's own pricing page on 23 November 2026 and copied the price, the unit and anything offered free. Where a page fills in its numbers in the browser, we read the same figure from the vendor's own public price list and say so.
- We only list what a page says. If a page did not open, or a number did not show, the vendor is marked "not verified" and no number is given.
- Third-party price estimates are left out. They can be useful in a negotiation, but they are not the vendor's own list price.
- Nothing here says what any product cannot do. We have not tested these tools against each other.
- Vendors are listed alphabetically, with our own entry last.
- Corrections go to hello@onamsecurity.com and we apply them.

## Why public pricing helps a buyer

A published price lets you work out a rough budget before the first sales call, compare the pricing unit across tools, and spot the plan where a feature you need begins. It does not tell you the final bill. Most published prices still have volume discounts, minimums or add-ons, so read the unit and the small print as carefully as the number.

The pricing unit matters as much as the price. On this list you will find tools priced per resource, per check, per cloud account, per monitored asset, per user, per developer and as a share of cloud spend. Two tools with the same headline price can cost very different amounts for the same estate.

## CSPM tools with public prices, in their own words

### 1. AWS Security Hub

AWS describes Security Hub as offering "a unified pricing model with an Essentials plan foundation, optional add-ons, and an Extended plan for curated partner solutions." The Essentials plan is priced per "Resource unit / mo" on a "Pay-as-you-go" basis, and its included capabilities list "Cloud Security Posture Management (Security Hub CSPM)". The page's price list sets this at $3.75 per resource unit per month in US East (N. Virginia). On the unit: "Pricing is anchored on Amazon EC2 instance, Azure Virtual Machines, and GCP Virtual Machines as 1 resource unit", with "12 functions = 1 resource unit", "18 images = 1 resource unit" and "125 identity resources = 1 resource unit". The page also says "Try AWS Security Hub at no cost with a 30-day free trial that includes Essentials plan capabilities." Source: aws.amazon.com/security-hub/pricing, accessed 23 November 2026. When we re-read the page on 27 November 2026, it also said Essentials "includes multicloud (Microsoft Azure and Google Cloud Platform (GCP)) coverage".

The standalone Security Hub CSPM is "priced along three dimensions: the quantity of security checks, the quantity of finding ingestion events, and the quantity of rule evaluations processed per month." Its worked examples use "$0.0010 per check (first 100,000 checks tier)" and a "first 10,000 events free tier" for finding ingestion, and "You can try AWS Security Hub CSPM at no cost with a 30-day free trial." AWS Config is required for AWS checks and "configuration items are priced separately." Source: aws.amazon.com/security-hub/cspm/pricing, accessed 23 November 2026.

- **Worth checking:** which of the two pricing models applies to your accounts, and the AWS Config charges that sit alongside CSPM checks.

### 2. Aikido

Aikido's free Developer plan is listed at "$0 / free forever", "Incl. 2 users", with "No credit card required". Its free features include "Cloud", described as "Misconfiguration checks (CSPM), Container & Virtual Machine Scanning, Cloud Asset Graph Search, IaC, and more", within limits that include "1 Cloud Account". The paid plans, Basic, Pro and Advanced, show a monthly "Total fee (incl. 10 users)" that changes as you select more users, and Enterprise is custom. The page notes "Prices do not include withholding, import, sales, VAT, or other local taxes." Source: aikido.dev/pricing, accessed 23 November 2026.

- **Worth checking:** the price is set by the number of users, so confirm how many cloud accounts each plan covers (the page lists 3 for Basic and 10 for Pro).

### 3. Cloudanix

Cloudanix lists "Cloud Pro" posture at "$3.49 / monitored asset / month", with "Min. 100 monitored assets", and runtime at "$14.99 / workload / month", with "Min. 25 protected workloads". Enterprise is "Custom pricing". On trials, the page says "First month on us", and Pro sign-up needs a card on file. Source: cloudanix.com/pricing, accessed 23 November 2026.

- **Worth checking:** what counts as a monitored asset in your estate.

### 4. Google Security Command Center

Google says "Security Command Center offers three service tiers: Standard, Premium, and Enterprise", with Standard "Free of charge", and "Google Cloud charges only for the Premium and Enterprise service tiers of Security Command Center." Premium is sold two ways. As a subscription, "the cost of the subscription is 5% of your projected annualized run rate of Google Cloud spend", and "The minimum annual cost of a Security Command Center Premium subscription is $15,000." On pay-as-you-go for project-level activations, the rate table lists Compute Engine at "$0.0071 / 1 hour" and Cloud SQL at "$0.0071 / 1 hour", among other services. Enterprise is "Subscription-based pricing for organization-level activations only." Source: cloud.google.com/security-command-center/pricing, accessed 23 November 2026.

- **Worth checking:** whether you would activate at project or organisation level, since the pay-as-you-go rates differ.

### 5. Microsoft Defender for Cloud

Microsoft says "Foundational CSPM (for free) provides continuous assessments, security recommendations, Secure Score, and the Microsoft cloud security benchmark across Azure, Amazon Web Services(AWS), and Google Cloud." The paid plan, Defender CSPM, "provides advanced security posture capabilities including agentless vulnerability scanning, attack path analysis, integrated data-aware security posture, code to cloud contextualization, and an intelligent cloud security graph." On the unit: "Pricing is dependent on cloud size, with billing based only on Server, Storage account, Database, Serverless Containers, and Serverless resource counts", and "8 functions and/or web apps = 1 billable resource". Source: azure.microsoft.com, Defender for Cloud pricing, accessed 23 November 2026.

The pricing page fills in the Defender CSPM figure in your browser. Microsoft's public Azure Retail Prices API lists the "DCSPM Node" meter at $0.006849 per hour, which is about $5 per billable resource a month (prices.azure.com, accessed 23 November 2026).

- **Worth checking:** which of your resources are billable, and whether Defender CSPM is already part of an agreement you have with Microsoft.

### 6. Plerion

Plerion says "There's one plan. Every customer gets the full platform, our agent, and a customer success engineer, whatever their cloud bill." The price is set by your cloud spend band. For example, the page's calculator shows a "Fixed monthly cloud bill" of "$100,000 – $130,000" giving an "Estimated fixed monthly Plerion bill" of "$3,100 – $3,700". Runtime or code security is a paid add-on, and "Usage over your license, billed at list price". On trials: "Is there a free trial? Yes, sign up, connect your cloud in about 10 minutes and see your real findings", and on AWS Marketplace "You can start a 30-day free trial with your AWS account." Source: plerion.com/pricing, accessed 23 November 2026.

- **Worth checking:** the band your cloud bill falls in, and what is excluded from it (the page gives Marketplace spending as an example).

### 7. Prowler

Prowler's open-source scanner is free: "Yes, forever, under Apache-2.0", and the CLI, SDK and Local Server "run every check on every provider." The hosted Prowler Cloud plan is "$79" "per cloud account / month, billed annually", or $99 per account billed monthly. The free trial is "$0" "for 7 days", with "No credit card, no cloud account limit." A Private Cloud option, "Deployed in your environment", is "Custom", via "AWS Marketplace or a direct quote." Source: prowler.com/pricing, accessed 23 November 2026.

- **Worth checking:** whether you want to run the open-source tool yourself or pay for the hosted service, and how many cloud accounts you have.

### 8. Upwind (through AWS Security Hub)

We did not find a price list on Upwind's own site. AWS lists Upwind as a curated partner in the Security Hub Extended plan, with "Upwind (Cloud Security) Per resource per month $3.75", "Upwind (Sensors) Per resource per month $7.00" and "Upwind (Shift Left) Per resource per month $5.25". AWS notes that "The Security Hub Essentials plan must be enabled before activating Extended Plan solutions" and "Extended Plan charges are in addition to Essentials plan charges." Source: aws.amazon.com/security-hub/pricing, accessed 23 November 2026.

- **Worth checking:** whether buying through AWS or directly from Upwind suits you, and how the Essentials charge adds to the total.

## CSPM tools that price by quote

These vendors did not show list prices on the pages we read on 23 November 2026. A quote-based price is common for large platforms and usually reflects discounts tied to the size and length of the contract.

- **CrowdStrike Falcon Cloud Security.** The pricing page lists endpoint bundles (Falcon Go, Pro, Enterprise and Complete); cloud security is not priced there (crowdstrike.com/en-us/pricing).
- **Cortex Cloud (Palo Alto Networks).** The product page offers "Request demo" and shows no price (paloaltonetworks.com/cortex/cloud).
- **Lacework FortiCNAPP (Fortinet).** The product page offers "Schedule a FortiCNAPP Demo", "Contact Sales" and links to "Free Trials" (fortinet.com/products/forticnapp).
- **Sysdig.** The page says "Prices tailored to your needs" with "Request a quote". For CNAPP, "Licensing is based on the number of hosts in a customer's environment (compute instances for CSPM)" (sysdig.com/pricing).
- **Tenable Cloud Security.** The buy page prices Nessus and some Tenable One products, and for others says to "request a customized quote" (tenable.com/buy).
- **Wiz.** The pricing page names "Wiz One", "Wiz Go" and "À la Carte" and asks you to fill in a pricing request (wiz.io/pricing).
- **Orca Security.** Orca's pricing page did not open when we tried, so we have not verified how Orca prices. Please check orca.security directly.

## And Onam Security (that is us)

Onam publishes its prices on the [pricing page](/pricing), with a calculator:

- **Complete:** $20 per unit a month. It includes posture (CSPM, KSPM) and compliance, identity and permissions (CIEM), sensitive data (DSPM), and agentless vulnerability and malware scanning.
- **Posture:** $14 per unit a month. Everything in Complete except vulnerability and malware scanning, for teams that already run a scanner.
- **Code security:** $39 per active developer a month.
- **Minimum:** 25 units a month, so the smallest Complete bill is $500 a month and the smallest Posture bill is $350.

**What a unit is.** Each virtual machine, Kubernetes node and Kubernetes cluster counts as 1 unit. Two managed databases, two warehouses or NoSQL accounts, or two AI and ML services count as 1 unit. Four caches, search or stream services count as 1 unit. Ten storage buckets, ten file systems or NoSQL tables, ten serverless containers, or ten self-managed servers and devices count as 1 unit. Twenty container image repositories, or fifty functions and web apps, count as 1 unit. Identities and roles, networks and subnets, security groups, load balancers, disks, snapshots, keys, policies, DNS and logs are scanned and reported at no charge.

**What is free (updated 27 November 2026).** There is no time-limited trial. The free plan covers up to 25 units, counted the same way as the paid plans, with API-based scanning only: posture and compliance (CSPM), identity and permissions (CIEM), data stores found through cloud APIs (DSPM checks, no content classification) and AI-SPM. Kubernetes posture, data-content classification and vulnerability and malware scanning need a scanner, so they are on paid plans. No card is needed; you register and the team emails you the login. We also run a [free one-time audit scan](/audit-scan) of one cloud account and go through the findings with you.

- **The honest gap:** we are a young company with no public reference customers yet, so please test us on your own accounts before you decide.

## How to choose using public prices

Start from your own estate before comparing numbers:

- **Count the thing each tool charges for.** Write down your virtual machines, databases, buckets, functions, cloud accounts and developers. Then price each shortlisted tool with its own unit.
- **Use the free tiers first.** Microsoft's Foundational CSPM, Google's Standard tier, Prowler's open-source scanner, Aikido's Developer plan and Onam's free plan let you see real findings before you spend anything.
- **Look for the minimum.** Several published prices have a floor: 100 monitored assets at Cloudanix, $15,000 a year for Google's Premium subscription, 25 units at Onam.
- **Check what is an add-on.** Runtime, code security, vulnerability scanning and threat detection are often priced separately. Compare the bundle you actually need.
- **Ask quote-based vendors for the unit.** Even without a list price, every vendor can tell you what the price grows with. That makes their quote comparable with the published ones.
- **Test on the same accounts.** A low price only helps if the tool covers your clouds and finds what matters to you. Run two or three tools on the same non-production accounts for two weeks.

:::faq Frequently asked questions
### Which CSPM tools have public pricing?

As of 23 November 2026 (Onam re-checked 27 November): AWS Security Hub, Google Security Command Center, Microsoft Defender for Cloud, Prowler, Cloudanix, Plerion, Aikido and Onam Security publish prices on their own pages. Upwind's per-resource prices are published on the AWS Security Hub pricing page. Wiz, Cortex Cloud, CrowdStrike, Sysdig, Tenable and FortiCNAPP price by quote; we could not verify how Orca prices.

### Is there a free CSPM tool?

Yes. Microsoft's Foundational CSPM in Defender for Cloud is free, Google's Security Command Center Standard tier is "Free of charge", Prowler's open-source scanner is free under Apache-2.0, Aikido's Developer plan includes CSPM for one cloud account at $0, and Onam's free plan covers up to 25 units with API-based scanning. AWS Security Hub and Security Hub CSPM have a 30-day free trial.

### How is CSPM usually priced?

The units vary. On this list we found per resource (AWS Security Hub, Microsoft Defender CSPM, Upwind), per security check (Security Hub CSPM), per cloud account (Prowler), per monitored asset (Cloudanix), by cloud spend (Plerion and Google's Premium subscription), per user (Aikido), per host (Sysdig) and per unit counted by resource type (Onam).

### How much does Microsoft Defender CSPM cost?

Foundational CSPM is free. Defender CSPM is billed per billable resource; Microsoft's public Azure Retail Prices API lists it at $0.006849 per hour, about $5 per billable resource a month, as of 23 November 2026.

### Does Wiz publish its pricing?

No. Wiz's pricing page names the Wiz One and Wiz Go packages and an à la carte option, and asks you to request a quote.

### How much does Onam Security cost?

$20 per unit a month for Complete, which includes data security; $14 per unit a month for Posture; and $39 per active developer a month for code security. The minimum is 25 units. There is no time-limited trial, but there is a free plan of up to 25 units (API-based scanning only, no card) and a free one-time audit scan. Details are on the [pricing page](/pricing).

### What is a unit in Onam's pricing?

A virtual machine, a Kubernetes node or a Kubernetes cluster is 1 unit each. Other resources count as fractions, for example 2 managed databases, 10 storage buckets or 50 functions per unit. Identities, networks, security groups, keys, policies and logs are not charged.
:::

## Corrections

Last updated 27 November 2026 (Onam's free plan; the Security Hub multicloud line). Every other vendor page above was read on 23 November 2026, and every statement about another vendor is a quotation or a figure from that vendor's own public page or price list. Prices change often, so check the source before you buy. If anything here is wrong or out of date, including anything about us, email hello@onamsecurity.com and it will be corrected.

*Read next: [Best CSPM tools in 2026](/resources/blog/best-cspm-tools), [Wiz.io alternatives and competitors](/resources/blog/wiz-alternatives), and [what a CNAPP is](/learn/cnapp).*
`,
  },
  {
    slug: "prisma-cloud-alternatives",
    title: "Prisma Cloud alternatives 2026: 10 compared, now that it is Cortex Cloud",
    category: "Buyer's Guide",
    tags: ["cnapp","cspm","vendor-list"],
    excerpt: "Prisma Cloud alternatives for 2026, now that Palo Alto sells it as Cortex Cloud: Wiz, Orca, Defender, CrowdStrike, Sysdig and more, in their own words.",
    author: "anup-yadav",
    date: "November 23, 2026",
    updated: "November 27, 2026",
    readTime: "11 min",
    body: `
*Vendor pages read 23 November 2026. Updated 27 November 2026: Onam's own figures and free plan. Onam sells a cloud security platform and is on this list; where we mention it, it is labelled. How the list was built is at the end.*

## The short answer

Prisma Cloud alternatives worth comparing in 2026 include **Wiz**, **Orca Security**, **Microsoft Defender for Cloud**, **CrowdStrike Falcon Cloud Security**, **Sysdig Secure**, **Tenable One Cloud Exposure** (formerly Tenable Cloud Security), **Aqua Security**, **Check Point** and **Fortinet's Lacework FortiCNAPP**. Prisma Cloud itself is now sold by Palo Alto Networks as **Cortex Cloud**, which Palo Alto calls "the next version of Prisma Cloud". Wiz and Orca are agentless first. Defender for Cloud has a free foundational tier (source: learn.microsoft.com, Defender for Cloud overview, accessed 23 November 2026). Sysdig and Aqua lead with runtime. Choose by your clouds, the security vendor you already run and how much you want installed on workloads.

## Prisma Cloud alternatives at a glance

The deployment and ranking columns say what each vendor's own page says, on the date shown further down. "Best fit" is our view. Pricing says only what is public.

| Platform | Best fit, in our view | Deployment, as the vendor describes it | Ranking, as described | Public pricing |
| --- | --- | --- | --- | --- |
| Aqua Security | Container-heavy teams that want runtime enforcement | Agent-based, enforces locally | Risk filtered by what is actually executing | Ask for a quote |
| Check Point | Check Point network estates | Posture plus cloud security gateways | Prioritises risks across apps, network and workloads | Ask for a quote |
| CrowdStrike Falcon Cloud Security | Teams already running the Falcon sensor | Unified agent and agentless | Adversary intelligence and graph-based context | Ask for a quote |
| Lacework FortiCNAPP (Fortinet) | Fortinet network estates | Not stated on the page we read; ask | Attack path visualisation | Ask for a quote |
| Microsoft Defender for Cloud | Azure-centred estates | Agentless for AWS and GCP; Defender for Endpoint for servers | Secure score; attack paths in paid Defender CSPM | Published; foundational CSPM is free |
| Orca Security | Teams that want agentless-first scanning | SideScanning, plus optional Orca Sensor | Dynamic scoring and attack path analysis | Ask for a quote |
| Sysdig Secure | Kubernetes-heavy teams that want runtime depth | Agentless posture plus an agent | Runtime insights with cloud context | Ask for a quote |
| Tenable One Cloud Exposure | Tenable vulnerability management customers | AWS, Azure, GCP; in-account scanning add-on | Toxic combinations with attack paths | Ask for a quote |
| Wiz | Teams that want API-first with an optional sensor | Connects via API; Wiz Sensor for runtime | One prioritised list of toxic combinations | Packages quoted on request |
| Onam Security (us) | Estates including OCI, Alibaba or IBM Cloud; teams that want risk in money | Read-only cloud roles for posture; agentless workload scanning in your account | FAIR-style loss estimate per finding | $20 per unit a month Complete, $14 Posture, $39 per active developer ([pricing](/pricing)) |

## Why teams look for a Prisma Cloud alternative

The reasons are usually ordinary, and none of them is a verdict on Palo Alto Networks.

- **A renewal is coming.** Palo Alto says "Prisma Cloud uses a credit-based licensing module" (source: paloaltonetworks.com/prisma/cloud, accessed 23 November 2026), and teams often want to check how their usage maps to the price.
- **The product has a new name and a new home.** In February 2025 Palo Alto said Prisma Cloud would merge with Cortex CDR to form Cortex Cloud, with a seamless upgrade for existing customers. Even a smooth upgrade changes the console and the workflow, so many teams look at the market again.
- **An agent rollout is on the table.** Cortex Cloud pairs agentless scanning with "lightweight runtime agents for continuous threat monitoring and active protection" (source: paloaltonetworks.com/cortex/cloud, accessed 23 November 2026). Some teams are happy to deploy it; others prefer to install as little as possible on workloads and want to compare first.
- **The estate changed.** A new cloud arrived, Kubernetes grew, or the board started asking for risk in money.

Cortex Cloud belongs on the same shortlist. The fair way to decide is to put the same questions to every platform, including Cortex Cloud and including us.

## First, be clear what you would be replacing

Palo Alto's launch release of 13 February 2025 introduced "Cortex® Cloud, the next version of Prisma Cloud", and said "Prisma Cloud is merged with Cortex CDR to form Cortex Cloud, stopping attacks in real-time" and "Existing Prisma Cloud customers will experience a seamless upgrade to Cortex Cloud." Source: paloaltonetworks.com/company/press, "Palo Alto Networks Introduces Cortex Cloud", accessed 23 November 2026.

The Cortex Cloud page says it "brings together proactive prevention, autonomous risk reduction and real-time defense in one unified platform". On deployment: "Cortex Cloud combines agentless scanning for cloud asset discovery, posture management and risk assessment with lightweight runtime agents for continuous threat monitoring and active protection." Source: paloaltonetworks.com/cortex/cloud, accessed 23 November 2026.

The Prisma Cloud page is still online. It lists "two deployment models: SaaS (Prisma Cloud Enterprise Edition) and Self-Hosted (Prisma Cloud Compute Edition)" and says "Prisma Cloud uses a credit-based licensing module". Source: paloaltonetworks.com/prisma/cloud, accessed 23 November 2026.

In plain terms: Prisma Cloud and Cortex Cloud are one product line, and Cortex Cloud is the newer version, built on Palo Alto's Cortex security operations platform. If your contract still says Prisma Cloud, ask your account team which edition you are on and what the move to Cortex Cloud means for your licence.

## Ten Prisma Cloud alternatives, in their own words

### 1. Aqua Security

Aqua says "Aqua Security is a cloud native application protection platform built to secure applications from development through production." On prioritisation: "Aquasec filters vulnerability risk based on what is actually executing in the workload". On deployment: "Aquasec's agent-based architecture enforces protection locally, even when environments are disconnected or air gapped". Source: aquasec.com/aqua-cloud-native-security-platform, accessed 23 November 2026.

- **Best for, in our view:** container and Kubernetes-heavy teams, including air-gapped or on-premises clusters, that want enforcement where workloads run.
- **Trade-off to check:** which workloads the agent must reach, and who owns that rollout.
- **Ask them:** how posture findings and runtime findings are ranked in one queue.

### 2. Check Point

The page at Check Point's CloudGuard address now uses the Check Point name: "Check Point is a comprehensive cloud security platform that allows you to prevent threats and prioritize risks in the cloud across your applications, network, and workloads." It also describes a partnership: "Check Point and Wiz Deliver End-to-End Cloud Security". Source: checkpoint.com/cloudguard, accessed 23 November 2026.

- **Best for, in our view:** organisations that already run Check Point firewalls and want cloud network security and posture from the same vendor.
- **Trade-off to check:** which product names are on the quote, and what the Wiz partnership means for what you buy from each company.
- **Ask them:** which posture features are Check Point's own and which come through the partnership.

### 3. CrowdStrike Falcon Cloud Security

CrowdStrike describes "The most complete CNAPP with unified agent and agentless protection, from code to cloud." On prioritisation: "CrowdStrike enriches cloud risk detections with adversary intelligence and graph-based context, enabling you to prioritize exploitable exposures and prevent breaches." Source: crowdstrike.com/platform/cloud-security, accessed 23 November 2026.

- **Best for, in our view:** organisations already running the Falcon sensor on endpoints.
- **Trade-off to check:** which protections need the sensor, and what a workload without it receives.
- **Ask them:** how a posture finding is ranked when no adversary intelligence applies to it.

### 4. Lacework FortiCNAPP (Fortinet)

Fortinet says "FortiCNAPP provides unmatched visibility and context to simplify securing everything from code to cloud". On attack paths: "Quickly visualize complex relationships between entities, risks, and threats to gain deeper insight into potential attack paths." Source: fortinet.com/products/forticnapp, accessed 23 November 2026.

- **Best for, in our view:** Fortinet estates that want cloud posture from the vendor already running the network.
- **Trade-off to check:** the page we read does not state the deployment model, so confirm agent or agentless per workload type.
- **Ask them:** what unit the ranking is expressed in.

### 5. Microsoft Defender for Cloud

Microsoft describes Defender for Cloud as a CNAPP, "which is a unified solution that combines multiple cloud security tools to protect applications across their entire lifecycle." For other clouds: "Connect to your multicloud environments by using agentless methods for CSPM insight and CWPP protection." Servers are protected "through Microsoft Defender for Endpoint". Source: learn.microsoft.com, Defender for Cloud overview, accessed 23 November 2026.

- **Best for, in our view:** Azure-centred estates, where it is often already licensed.
- **Trade-off to check:** foundational CSPM is free, while attack path analysis sits in the paid Defender CSPM plan, where "Pricing is dependent on cloud size" (azure.microsoft.com, Defender for Cloud pricing, accessed 23 November 2026).
- **Ask them:** how AWS and GCP resources are treated compared with Azure ones.

### 6. Orca Security

Orca's platform page describes "All-in-One Security For Cloud-Native and AI-Native Apps". Prioritisation is "Dynamic scoring & attack path analysis". Deployment is Orca SideScanning, "Agentless scanning across every workload", with the Orca Sensor for "Runtime observability & protection." Source: orca.security/platform, accessed 23 November 2026.

- **Best for, in our view:** teams that want agentless scanning first, adding a sensor only where they choose.
- **Trade-off to check:** what the sensor adds over SideScanning, and on which workloads you would need it.
- **Ask them:** how a finding on one cloud is ranked against a finding on another.

### 7. Sysdig Secure

Sysdig calls itself "The real-time cloud defense platform for teams who will not compromise on security." On prioritisation: "Sysdig prioritizes risk by combining runtime insights with cloud context to focus your team on what’s truly exploitable." Its page describes "Agent & agentless deployments". Source: sysdig.com/platform/secure, accessed 23 November 2026.

- **Best for, in our view:** container and Kubernetes-heavy teams that want runtime insight to drive prioritisation.
- **Trade-off to check:** which prioritisation signals depend on the agent.
- **Ask them:** what the ranking looks like where the agent is not running.

### 8. Tenable One Cloud Exposure

Tenable's old Cloud Security address now leads to Tenable One Cloud Exposure, which aims to "Prevent cloud breaches and reduce cloud risk by closing gaps that misconfigurations, risky entitlements, and vulnerabilities create across multi-cloud and hybrid environments". On prioritisation: "Identify toxic combinations of risk first, with clear attack path visualizations". It "integrates with all major cloud providers (AWS, Azure, GCP)", and in-account scanning is an add-on where "the data never leaves the environment." Source: tenable.com/cloud-security/products/cnapp, accessed 23 November 2026.

- **Best for, in our view:** organisations already using Tenable for vulnerability management.
- **Trade-off to check:** which scanning mode your quote includes.
- **Ask them:** how cloud findings rank against on-premises vulnerabilities in one queue.

### 9. Wiz

Wiz says "Built for cloud and AI, Wiz AI-APP is the platform to secure your AI applications from code to runtime." On prioritisation: "A single list of prioritized issues of toxic combinations of cloud and AI risk that have a high probability of being exploited and would lead to significant business impact." On runtime: "Runtime protection from the Wiz Sensor stops threats and provides deep, real-time threat detection with context for better prioritization." Source: wiz.io/platform, accessed 23 November 2026. Its pricing page lists Wiz One, Wiz Go and à la carte options by custom quote (wiz.io/pricing, 23 November 2026). Google completed its acquisition of Wiz in March 2026.

- **Best for, in our view:** teams that want to connect by API first and add a runtime sensor only where needed.
- **Trade-off to check:** which protections come from the API connection and which need the Wiz Sensor.
- **Ask them:** which package your use cases fall into. See also our [Wiz alternatives guide](/resources/blog/wiz-alternatives).

### And Onam Security (that is us)

${ONAM_AT_A_GLANCE}

${ONAM_PRICES}

- **Best for, in our view:** estates that run OCI, Alibaba Cloud or IBM Cloud alongside AWS, Azure or GCP, and teams that need to rank risk in money for a board.
- **The honest gap:** we have no public reference customers yet, and no live runtime enforcement. API-based posture scanning cannot see inside a running process. If inline blocking is what you are buying, buy it from one of the vendors above who sells it.
- **Ask us:** the same questions as everyone else. Our answers are on the [Onam vs Cortex Cloud](/compare/onam-vs-cortex-cloud.html) page.

## How to choose a Prisma Cloud alternative

Start from your own situation:

- **You are happy with Palo Alto and the agent suits you.** Price the move to Cortex Cloud, and run one alternative beside it so you have a real comparison at renewal.
- **You want as little as possible installed on workloads.** Put agentless-first platforms such as Wiz and Orca against Cortex Cloud in the same accounts, in the same two weeks.
- **You are Azure-first.** Price Defender CSPM first; you may already own part of it.
- **You already run CrowdStrike, Check Point or Fortinet.** Their cloud products extend a console your team knows. Test the posture side as hard as the runtime side.
- **Containers and runtime matter most.** Shortlist runtime-first platforms such as Sysdig and Aqua.
- **You run more than the big three clouds, or the board wants risk in money.** That is the case we built Onam for; test us against the incumbent.

Then ask every finalist the same questions:

| Question | Why it matters |
| --- | --- |
| What does onboarding grant, and what needs an agent? | Whatever needs a rollout tends to reach only part of the estate. |
| How many clouds get first-class treatment? | Ask for the per-cloud rule breakdown. |
| What unit is the ranking expressed in? | A score ranks findings against each other. A money figure ranks them against everything else you fund. |
| What does the price grow with? | Credits, resources, workloads and developers scale differently. |
| What happens to your Prisma Cloud policies and reports? | Custom policies, alert rules and reports need to be rebuilt somewhere. |

Pick two alternatives plus Cortex Cloud and give each read-only access to the same non-production accounts. Compare what each ranks first and why. Our [CNAPP POC question list](/resources/blog/wiz-vs-orca-poc-questions) has the full set of questions. If you want to include us, start on the free plan or ask for the free audit scan of one account.

## How this list was built

- Each vendor is quoted from its own public page, verbatim, with the address and the date. If a page changes, the quote is out of date, and we will update it when told.
- We did not test these products. "Trade-off to check" means a design choice stated on the vendor's own page that you should confirm fits you.
- No ranking. Vendors are listed alphabetically, with our own entry last.
- SentinelOne's cloud security page would not open for us on the day we checked, so SentinelOne Singularity Cloud Security is left out of this edition. We will add it once we can quote its page.
- Corrections go to hello@onamsecurity.com and we apply them.

:::faq Frequently asked questions
### What are the best Prisma Cloud alternatives in 2026?

The alternatives covered here for Prisma Cloud (now Cortex Cloud) are Wiz, Orca Security, Microsoft Defender for Cloud, CrowdStrike Falcon Cloud Security, Sysdig Secure, Tenable One Cloud Exposure, Aqua Security, Check Point, Lacework FortiCNAPP and SentinelOne Singularity Cloud Security, with newer platforms such as Onam. "Best" depends on your clouds, the vendor you already run and whether you want an agent on workloads, so trial two or three side by side.

### Is Prisma Cloud now Cortex Cloud?

Yes. In February 2025 Palo Alto Networks introduced Cortex Cloud as "the next version of Prisma Cloud", formed by merging Prisma Cloud with Cortex CDR, and said existing Prisma Cloud customers would get a seamless upgrade. The Prisma Cloud page is still online, so you will see both names. Ask your account team which one your contract covers.

### What is a cheaper alternative to Prisma Cloud?

The Palo Alto pages we read show no list prices, so any comparison starts with a quote. Microsoft publishes Defender for Cloud pricing and its foundational CSPM tier is free (source: learn.microsoft.com, Defender for Cloud overview, accessed 23 November 2026). Onam publishes $20 per unit a month for Complete, $14 for Posture and $39 per active developer for code security, and has a free plan of up to 25 units plus a free one-time audit scan ([pricing](/pricing)). The other pages we read showed no list prices. Compare tools on the same accounts, because a lower price only helps if it covers what you need.

### Is there an agentless alternative to Prisma Cloud?

Wiz, Orca, Microsoft Defender for Cloud and Sysdig all describe agentless scanning on their own pages, usually with an optional agent or sensor for runtime. Onam's posture scanning connects through read-only cloud roles, and its agentless workload scanning runs inside your account. Cortex Cloud also describes agentless scanning for posture.
:::

## Corrections

Last updated 27 November 2026 (Onam's own figures and free plan). Every vendor page quoted here was read on 23 November 2026, and every statement about another vendor is a quotation from that vendor's own public page. If any of it is wrong or out of date, including anything about us, email hello@onamsecurity.com and it will be corrected.

*Read next: [Wiz alternatives and competitors](/resources/blog/wiz-alternatives), [Best CSPM tools in 2026](/resources/blog/best-cspm-tools), [Wiz vs Orca POC: 30 questions to ask](/resources/blog/wiz-vs-orca-poc-questions), and [what a CNAPP is](/learn/cnapp).*
`,
  },
  {
    slug: "orca-security-alternatives",
    title: "Orca Security alternatives & competitors 2026: 8 compared, in their own words",
    category: "Buyer's Guide",
    tags: ["cnapp","cspm","vendor-list"],
    excerpt: "Orca Security alternatives for 2026, each quoted from its own site with a date: Wiz, Cortex Cloud, Defender, CrowdStrike, Sysdig, Upwind, Aqua, Tenable.",
    author: "anup-yadav",
    date: "November 23, 2026",
    updated: "November 27, 2026",
    readTime: "11 min",
    body: `
*Vendor pages read 23 November 2026. Updated 27 November 2026: Onam's own figures and free plan. Onam sells a cloud security platform and is on this list; where we mention it, it is labelled. How the list was built is at the end.*

## The short answer

Orca Security alternatives worth comparing in 2026 include **Wiz**, **Palo Alto Networks Cortex Cloud** (formerly Prisma Cloud), **Microsoft Defender for Cloud**, **CrowdStrike Falcon Cloud Security**, **Sysdig Secure**, **Tenable One Cloud Exposure**, **Upwind** and **Aqua Security**. Wiz is closest to Orca in design: both describe agentless scanning with an optional runtime sensor. Defender for Cloud has a free foundational tier. Choose by your clouds, the security vendor you already run, and how much runtime protection you need.

## Orca Security alternatives at a glance

Deployment and ranking are what each vendor's own page says, on the date given below. "Best fit" is our view. Pricing says only what is public.

| Platform | Best fit, in our view | Deployment, as the vendor describes it | Ranking, as described | Public pricing |
| --- | --- | --- | --- | --- |
| Aqua Security | Container and Kubernetes teams that want enforcement on the workload | Agent-based enforcement; workload posture "without deploying agents" | Reachability, EPSS scores, evidence of active exploitation | Not on the pages we read |
| Cortex Cloud (Palo Alto) | Estates standardised on Palo Alto | Agentless scanning plus lightweight runtime agents | Connects vulnerabilities, misconfigurations, identities and exposure | Not on the pages we read |
| CrowdStrike Falcon Cloud Security | Teams already running the Falcon sensor | Agent and agentless | Adversary intelligence and graph-based context | Not on the pages we read |
| Defender for Cloud | Azure-centred estates | Agentless connectors for AWS and GCP | Secure score; attack paths in paid Defender CSPM | Published; foundational CSPM is free |
| Sysdig Secure | Container and Kubernetes-heavy teams | Agentless posture plus an agent | Runtime insights with cloud context | Not on the pages we read |
| Tenable One Cloud Exposure | Tenable vulnerability management customers | AWS, Azure, GCP integration; in-account scanning add-on | Toxic combinations, attack paths | "Request pricing" |
| Upwind | Teams that want runtime context to drive the ranking | Agentless cloud scanners plus runtime sensors | Runtime intelligence with workload, API and agent context | Not on the pages we read |
| Wiz | Teams that want Orca's agentless-first shape from another vendor | Connects via API; optional Wiz Sensor | A single list of toxic combinations | Custom quote |
| Onam Security (us) | Estates including OCI, Alibaba or IBM Cloud; teams that want risk in money | Read-only cloud roles for posture; agentless workload scanning in your account | FAIR-style loss estimate per finding | $20 per unit a month Complete, $14 Posture ([pricing](/pricing)) |

## Why teams look for an Orca alternative

The reasons are usually ordinary. A renewal is due and procurement wants a second quote. A new cloud arrived, perhaps with an acquisition. The team already pays an endpoint or network vendor that now sells cloud security, and someone asks whether one contract would be simpler. Finance wants a ranking it can read. Or the team wants more runtime protection this year.

None of those is a verdict on Orca. The fair way to answer them is to put the same questions to every platform, including Orca and including us.

## First, be clear what you would be replacing

Orca's page description reads: "Orca Security is the complete Cloud Security Platform that detects, prioritizes, and remediates security risks and compliance issues across your cloud estate." The platform page lists Orca SideScanning as "Agentless scanning across every workload." and the Orca Sensor as "Runtime observability & protection." Prioritisation is "Dynamic scoring & attack path analysis." Source: orca.security/platform, accessed 23 November 2026. We did not find list prices on the Orca pages we read.

So coverage starts agentless, with a sensor for runtime, and the ranking combines a score with attack paths. These are design choices, and the alternatives below make different ones. Write down which parts you rely on today; that list is what a replacement has to cover.

## Eight Orca competitors, in their own words

### 1. Aqua Security

Aqua says its platform will "Monitor behavior, detect exploitable risk, enforce policy and contain threats across the application lifecycle." On prioritisation: "Aquasec filters vulnerability risk based on what is actually executing in the workload, so teams act on real exposure instead of theoretical lists." On deployment: "Aquasec's agent-based architecture enforces protection locally, even when environments are disconnected or air gapped." Source: aquasec.com, accessed 23 November 2026. Its platform page adds that you can "See your cloud workload posture immediately, without deploying agents" (aquasec.com/aqua-cloud-native-security-platform, 23 November 2026).

- **Best for, in our view:** container and Kubernetes teams that want policy enforced on the workload, including in air-gapped environments.
- **Trade-off to check:** which parts run agentless and which need the agent.
- **Ask them:** how a posture finding with no runtime signal ranks against one with runtime evidence.

### 2. Cortex Cloud (Palo Alto Networks)

If your shortlist says Prisma Cloud, check which product name is on the quote. Palo Alto says "Cortex Cloud goes beyond traditional CNAPP solutions by unifying application security, cloud posture management and runtime defense in one platform." On prioritisation: "By connecting vulnerabilities, misconfigurations, identities and exposure risks, the platform identifies the issues that matter most". On deployment: "Cortex Cloud combines agentless scanning for cloud asset discovery, posture management and risk assessment with lightweight runtime agents for continuous threat monitoring and active protection." Source: paloaltonetworks.com/cortex/cloud, accessed 23 November 2026.

- **Best for, in our view:** estates standardised on Palo Alto, where one relationship covers network, endpoint and cloud.
- **Trade-off to check:** which workloads the runtime agents must reach for the protection you want.
- **Ask them:** how existing Prisma Cloud contracts map to Cortex Cloud.

### 3. CrowdStrike Falcon Cloud Security

CrowdStrike calls it "The most complete CNAPP with unified agent and agentless protection, from code to cloud." On prioritisation: "CrowdStrike enriches cloud risk detections with adversary intelligence and graph-based context, enabling you to prioritize exploitable exposures and prevent breaches." Source: crowdstrike.com/platform/cloud-security, accessed 23 November 2026.

- **Best for, in our view:** organisations already running the Falcon sensor on endpoints.
- **Trade-off to check:** which protections need the sensor, and what a workload without it receives.
- **Ask them:** how a posture finding is ranked when no adversary intelligence applies to it.

### 4. Microsoft Defender for Cloud

Microsoft describes Defender for Cloud as "a Cloud Native Application Protection Platform (CNAPP), which is a unified solution that combines multiple cloud security tools to protect applications across their entire lifecycle." Secure score will "Summarize your security posture based on the security recommendations." For other clouds: "Connect to your multicloud environments by using agentless methods for CSPM insight and CWPP protection", with connectors for AWS and GCP. Source: learn.microsoft.com, Defender for Cloud overview, accessed 23 November 2026.

- **Best for, in our view:** Azure-centred estates, where it is often already licensed.
- **Trade-off to check:** "Foundational CSPM (for free) provides continuous assessments, security recommendations, Secure Score, and the Microsoft cloud security benchmark", while attack path analysis sits in the paid Defender CSPM plan, priced publicly by billable resource (azure.microsoft.com, Defender for Cloud pricing, 23 November 2026).
- **Ask them:** how AWS and GCP resources are treated relative to Azure ones.

### 5. Sysdig Secure

Sysdig calls itself "The real-time cloud defense platform for teams who will not compromise on security." On prioritisation: "Sysdig prioritizes risk by combining runtime insights with cloud context to focus your team on what’s truly exploitable." On deployment, its agentless approach is "complemented by a scalable, performant agent that analyzes active processes in real time". Source: sysdig.com/platform/secure, accessed 23 November 2026.

- **Best for, in our view:** container and Kubernetes-heavy teams that want runtime insight to drive prioritisation.
- **Trade-off to check:** which prioritisation signals depend on the agent.
- **Ask them:** what the ranking looks like for accounts where the agent is not running.

### 6. Tenable One Cloud Exposure

The page at Tenable's Cloud Security address now names the product Tenable One Cloud Exposure. It aims to "Prevent cloud breaches and reduce cloud risk by closing gaps that misconfigurations, risky entitlements, and vulnerabilities create across multi-cloud and hybrid environments". On prioritisation: "Identify toxic combinations of risk first, with clear attack path visualizations and remediation workflows most likely to result in material damage." In-account scanning is an add-on, where "the data never leaves the environment." Source: tenable.com/products/tenable-cloud-security, accessed 23 November 2026.

- **Best for, in our view:** organisations already using Tenable for vulnerability management.
- **Trade-off to check:** which scanning mode is in the base product and which is the add-on.
- **Ask them:** how cloud findings rank against on-premises vulnerabilities in one queue.

### 7. Upwind

Upwind's home page says "Combine the context of your cloud workloads, APIs, and agents with runtime intelligence to identify the most critical risks, build a plan to fix them, and catch new attacks in real time." Source: upwind.io, accessed 23 November 2026. Its CNAPP page says "Upwind brings together the ease-of-use of agentless and the power of runtime", listing "Agentless Cloud Scanners" and "Runtime Sensors" (upwind.io/cnapp, 23 November 2026).

- **Best for, in our view:** teams that want runtime context, such as what is reachable, to decide what gets fixed first.
- **Trade-off to check:** which findings come from the agentless scanners alone and which need the sensors.
- **Ask them:** how the ranking changes where the sensor is not deployed.

### 8. Wiz

Wiz says "Built for cloud and AI, Wiz AI-APP is the platform to secure your AI applications from code to runtime." On prioritisation: "A single list of prioritized issues of toxic combinations of cloud and AI risk that have a high probability of being exploited and would lead to significant business impact." On deployment: "Wiz connects in minutes via API and achieves full coverage across cloud and AI resources", and "Runtime protection from the Wiz Sensor stops threats and provides deep, real-time threat detection with context for better prioritization." Source: wiz.io/platform, accessed 23 November 2026. Pricing is by custom quote (wiz.io/pricing, 23 November 2026).

- **Best for, in our view:** the closest design to Orca on this list, for teams that want that shape from a different vendor.
- **Trade-off to check:** what the sensor adds over API-based coverage, and where you would need it.
- **Ask them:** how a finding on one cloud is ranked against a finding on another. For a direct comparison, use our [Wiz vs Orca POC questions](/resources/blog/wiz-vs-orca-poc-questions).

### And Onam Security (that is us)

${ONAM_AT_A_GLANCE}

${ONAM_PRICES}

- **Best for, in our view:** estates that run OCI, Alibaba Cloud or IBM Cloud alongside AWS, Azure or GCP, and teams that need to rank risk in money for a board.
- **The honest gap:** we have no public reference customers yet, and no live runtime enforcement. If inline blocking is what you are buying, buy it from someone above who sells it.
- **Ask us:** the same questions as everyone else. Our answers are on the [Onam vs Orca](/compare/onam-vs-orca) page.

## How to choose an Orca alternative

- **You like Orca's agentless-first design and want a second quote.** Run Wiz against Orca in the same accounts, in the same two weeks.
- **You are Azure-first and already pay for Microsoft security.** Price Defender CSPM first; part of it may already be in what you own.
- **You run CrowdStrike or Palo Alto on endpoints and network.** Their cloud products extend an agent your team already operates. Test the posture side as hard as the runtime side.
- **Containers and Kubernetes are most of your estate.** Shortlist the platforms that lead with runtime, such as Sysdig, Upwind and Aqua.
- **You run more than the big three clouds, or the board wants risk in money.** That is the case we built Onam for.

Then put the same questions to every finalist:

| Question | Why it matters |
| --- | --- |
| How many clouds get first-class treatment? | Ask for the per-cloud rule breakdown as well as the headline. |
| What does onboarding grant, and what needs an agent? | Whatever needs a rollout may take time to reach the whole estate. |
| What unit is the ranking expressed in? | A score ranks findings against each other; a money figure ranks them against other spending. |
| Does it connect findings across engines and clouds? | The path that reaches data is often several ordinary findings in a row. |
| Is compliance evidence continuous? | Continuous evidence means you are ready for an audit on any day. |

For the POC itself, give two vendors plus Orca read-only access to the same non-production accounts for two weeks, and compare what each ranks first. Our [CNAPP POC question list](/resources/blog/wiz-vs-orca-poc-questions) has the full set, grouped by week. If you want to include us, start on the free plan or ask for the free audit scan of one account.

## How this list was built

- Each vendor is quoted verbatim from its own public page, with the address and date. If a page changes, tell us and we will update the quote.
- We did not test these products, and nothing here says what any of them cannot do. "Trade-off to check" means a design choice on the vendor's own page that you should confirm fits you.
- No ranking. Alphabetical order, with our own entry last.
- SentinelOne Singularity Cloud Security is often on these shortlists, but its page returned a security check for us on 23 November 2026, so we left it out rather than quote it from memory.

:::faq Frequently asked questions
### What are the best Orca Security alternatives in 2026?

The alternatives covered here for Orca Security are Wiz, Palo Alto Networks Cortex Cloud, Microsoft Defender for Cloud, CrowdStrike Falcon Cloud Security, Sysdig Secure, Tenable One Cloud Exposure, Upwind and Aqua Security. "Best" depends on your clouds, your current security vendor and how much runtime protection you need, so run the same POC against two or three of them.

### Who are Orca Security's main competitors?

In CNAPP and cloud security posture, platforms that compete with Orca include Wiz, Palo Alto Networks, Microsoft, CrowdStrike, Tenable, SentinelOne, Sysdig, Upwind and Aqua Security, along with newer platforms such as Onam.

### What is the difference between Orca and Wiz?

On their own pages, both describe agentless coverage, an optional runtime sensor (the Orca Sensor and the Wiz Sensor) and prioritisation built on attack paths or toxic combinations. The differences show up in your own accounts, so test both side by side; see [Wiz vs Orca: what to ask in a POC](/resources/blog/wiz-vs-orca-poc-questions).

### Is there a cheaper or free alternative to Orca Security?

We did not find Orca list prices on the pages we read, so a comparison starts with a quote. Microsoft publishes Defender for Cloud pricing and its foundational CSPM tier is free (source: learn.microsoft.com, Defender for Cloud overview, accessed 23 November 2026). Onam publishes $20 per unit a month for Complete and $14 per unit for Posture, and has a free plan of up to 25 units (API-based scanning only) plus a free one-time audit scan. A lower price only helps if it covers what you need, so compare tools on the same accounts.
:::

## Corrections

Last updated 27 November 2026 (Onam's own figures and free plan). Every vendor page quoted here was read on 23 November 2026, and every statement about another vendor is a quotation from its own public page. If anything is wrong or out of date, including anything about us, email hello@onamsecurity.com and we will correct it.

*Read next: [Wiz.io alternatives & competitors 2026](/resources/blog/wiz-alternatives), [Wiz vs Orca: what to ask in a POC](/resources/blog/wiz-vs-orca-poc-questions), and [Onam vs Orca](/compare/onam-vs-orca).*
`,
  },
  {
    slug: "wiz-vs-orca-poc-questions",
    title: "Wiz vs Orca POC: 30 questions to ask in any CNAPP trial",
    category: "Buyer's Guide",
    tags: ["cnapp","poc"],
    excerpt: "Running a Wiz vs Orca (or any CNAPP) POC? 30 vendor-neutral questions grouped by week: access, coverage, accuracy, prioritisation, remediation and cost.",
    author: "anup-yadav",
    date: "October 7, 2026",
    updated: "November 27, 2026",
    readTime: "9 min",
    body: `
A cloud security proof of concept usually ends with two vendors who both found plenty, both demoed well, and a team that still cannot say which one to buy. That is not the buyer's fault. Point any CNAPP at a messy cloud account and findings appear. The questions below are designed to separate platforms that look identical in a demo, whether your shortlist is Wiz vs Orca, Wiz vs Cortex Cloud, or anything else.

*Updated 27 November 2026: Onam's own answers below now use current figures, and they absorb our older post "Wiz vs Orca vs Prisma Cloud: 7 questions that decide a POC", which now redirects here. Onam sells a cloud security platform; where we mention it, it is labelled. Every question works just as well with us left off your list.*

## Before the POC: set it up so the answers mean something

Most POCs are decided before the first scan, by how they are set up.

- **Use the same accounts for every vendor.** Two or three non-production accounts you know have real problems, connected to every platform in the same week. Different accounts produce incomparable results.
- **Plant known issues.** Before connecting anyone, create five to ten misconfigurations you can name: a public storage bucket, a role with a wildcard policy, a security group open to the internet, an unencrypted database, a workload with a known vulnerable package and a path from it to sensitive data. You now have an answer key.
- **Write the success criteria down first.** Three to five outcomes, agreed with whoever signs the purchase, before any vendor is in the room.
- **Name one scorer per criterion,** so the platform with the best sales engineer does not win by default.

Two weeks is enough for everything below. A POC that needs longer is usually missing an answer key.

## Week 1, days 1–2: access and deployment

1. **Exactly what permissions does onboarding grant?** Ask for the policy or template before you run it, and read every action. Read-only should mean read-only.
2. **What runs in my account, and who pays for it?** Some scanning creates resources in your account, such as snapshots or scanner compute. Ask what, where, and whether it shows on your cloud bill.
3. **Which features need an agent or sensor, and on which workloads?** Both Wiz and Orca describe agentless scanning plus an optional runtime sensor on their own pages, so ask both precisely what the sensor adds and what a workload without it receives.
4. **Where does my data go?** Which region stores findings and metadata, what leaves the account, and how long it is retained.
5. **How long until the inventory is complete?** Do not ask, measure. Note when each account was connected and when its inventory stopped growing.

## Week 1, days 2–4: coverage

6. **Which of my clouds get the full engine?** Ask for the per-cloud rule breakdown, not the headline total, and a live demo on your second and third clouds, not only AWS.
7. **Which of my services are covered?** Export the inventory and compare it with your own list of services in use. The missing ones matter more than the count.
8. **How is Kubernetes covered?** Cluster configuration, workload configuration, RBAC, and whether a container finding links to the cloud identity the pod can assume. See [KSPM](/learn/kspm).
9. **What about identity?** Effective permissions, unused permissions, and cross-account trust. Ask on which clouds each of those works. See [CIEM](/learn/ciem).
10. **Does it see code and infrastructure as code?** And can it trace a runtime finding back to the Terraform or template that created it, so the fix is not undone on the next deploy?

## Week 1, day 5: accuracy

11. **Did it find every planted issue?** Score against your answer key. This is the single most objective test in the POC.
12. **How many of the top 50 findings are real?** Have an engineer mark each as real, false positive, or accepted risk. Compare the false-positive rate across vendors.
13. **How many findings are the same problem counted twice?** One public bucket can surface as a posture finding, a data finding and an exposure finding. Duplicates inflate counts and waste triage time.
14. **How fast does a change show up?** Make a configuration change and time how long until it appears as a finding, and how long until it closes after you fix it.
15. **How are exceptions handled?** Can you accept a risk with an owner, a reason and an expiry date, and does it come back when it expires?

## Week 2, days 1–2: prioritisation

16. **What does it rank first, and why?** Ask the vendor to explain the top three findings in your accounts, live, without slides.
17. **What unit is the ranking in?** A severity label, a score, or business impact? Ask how you would explain the number to a CFO. See [cloud risk quantification](/learn/cloud-risk-quantification).
18. **Does it connect findings across engines?** A public subnet, an over-privileged role and a vulnerable workload are each medium alone and serious together. Ask it to show that chain in your accounts. See [cloud attack paths](/learn/cloud-attack-path).
19. **Can an attack path cross a cloud boundary?** If you run more than one cloud, ask whether federation between them is modelled, and demo it.
20. **How are vulnerabilities weighted?** CVSS alone, or exploit likelihood such as EPSS and known-exploited status, and reachability? See [EPSS over CVSS](/resources/blog/epss-over-cvss).

## Week 2, days 3–4: remediation and workflow

21. **What does the fix guidance look like?** Console steps, CLI, and an infrastructure-as-code change. The IaC fix is the one that lasts.
22. **Does it route findings to the right owner?** By account, tag or team, into the ticketing tool you already use, without opening one ticket per duplicate.
23. **If it auto-remediates, with what permissions?** Any write access is a new attack surface. Ask what it can change, who approves, and how it is audited.
24. **Does a fix get verified?** The finding should close on the next scan, with evidence, not when someone ticks a box.
25. **Can each team see only its own estate?** Role-based access, scoped views, and SSO with group mapping.

## Week 2, day 5: compliance, cost and exit

26. **Which frameworks are mapped, and is evidence continuous?** Ask whether framework scores update as infrastructure changes or only when a report is exported.
27. **What will an auditor receive?** Export a report for one framework and ask your auditor whether it is usable.
28. **What unit does the price grow with?** Workloads, resources, accounts or spend, and what happens to the bill when your estate doubles.
29. **What is in the base package and what is an add-on?** Get it in writing against the features you used in the POC.
30. **How do I get my data out?** API access, bulk export, and what happens to your data when the contract ends.

## A scoring sheet you can copy

| Area | Weight (example) | Evidence to collect |
| --- | --- | --- |
| Access and deployment | 15% | Permission review, time to complete inventory |
| Coverage | 20% | Per-cloud breakdown, missing services |
| Accuracy | 25% | Planted issues found, false-positive rate in top 50 |
| Prioritisation | 20% | Top three explained live, cross-engine and cross-cloud paths |
| Remediation and workflow | 10% | IaC fix quality, ticket routing, fix verification |
| Compliance, cost and exit | 10% | Auditor feedback, pricing unit, export test |

Change the weights to match your success criteria, but fix them before the POC starts, not after you have a favourite.

## Wiz vs Orca specifically

Both vendors describe a similar shape on their own pages. Wiz says it "connects in minutes via API" with "Runtime protection from the Wiz Sensor" (wiz.io/platform, 7 October 2026). Orca describes "Agentless scanning across every workload" through SideScanning and "Runtime observability & protection" from the Orca Sensor (orca.security/platform, 7 October 2026). Because the architectures are close, the differences will show up in questions 11 to 20: what each finds in your accounts, how much is noise, and what each ranks first. That is where to spend your scoring time. For more options beyond these two, see [Wiz alternatives in 2026](/resources/blog/wiz-alternatives) and [the best CSPM tools](/resources/blog/best-cspm-tools).

## Warning signs during a POC

None of these proves a product is wrong for you, but each deserves a direct question.

- The demo only ever runs in the vendor's own tenant, never yours.
- The top findings are generic benchmark checks with no context about your environment.
- Rule counts are given as one total with no per-cloud breakdown.
- Nobody can explain, live, why the first finding is ranked first.
- Pricing arrives only after the POC is "won".

## Where Onam fits (our section)

If you include us, these are our answers to the questions that decide most POCs, stated so you can check them in your own accounts.

| Question | Onam's answer (product facts, 27 November 2026) |
| --- | --- |
| 1, 3. What does onboarding grant, and what runs in my account? | Posture scanning connects through read-only cloud roles you can read before you run them; agentless workload scanning runs inside your account. On AWS, Onam stores no secret: it assumes your role. |
| 6. Which clouds get the full engine? | Posture rules on seven clouds (AWS, Azure, Google Cloud, OCI, Alibaba Cloud, IBM Cloud, Kubernetes): 12,912 rule definitions, published per cloud. Definitions, not working checks: some are switched off or have no check yet. |
| 9. Identity: on which clouds? | Shadow-admin detection runs on AWS, Azure, Google Cloud and Kubernetes. Unused-access analysis (granted compared with used) runs on AWS and Google Cloud and needs cloud audit logs flowing into Onam; other clouds show granted access. |
| 10. Code to cloud? | Code findings link to the cloud workload or image built from them, with the method and confidence shown; IaC matches are labelled as suggestions. Terraform findings are fixed by prompt, like all code findings. |
| 16–19. What is first, and why? | One security graph across clouds, so a path can cross a provider boundary. Each finding carries a FAIR-style loss estimate with its inputs shown: an estimate for ranking, not a prediction. |
| 26. Frameworks? | 144 compliance frameworks: 119 with automated checks, 25 attestation-only. Controls with no automated check are marked for manual review. |

The honest limit: we have no public reference customers yet and no runtime enforcement. Response to threats is guidance only: Onam does not quarantine roles, revoke sessions or block IP addresses. If inline blocking is one of your success criteria, we will not meet it. The head-to-heads are on the [Onam vs Wiz](/compare/onam-vs-wiz) and [Onam vs Orca](/compare/onam-vs-orca) pages.

:::faq Frequently asked questions
### What questions should I ask during a Wiz vs Orca POC?

Ask what onboarding grants, what the runtime sensor adds, whether each platform found your planted issues, its false-positive rate in the top 50 findings, what it ranks first and why, how it routes and verifies fixes, and what unit the price grows with. The 30 questions above cover each week of a two-week POC.

### How long should a CNAPP POC take?

Two weeks is enough if you prepare an answer key of planted issues and agreed success criteria before the first vendor connects. Longer POCs usually signal unclear criteria rather than a harder evaluation.

### How many vendors should be in a POC?

Two or three, including your incumbent if you have one. More than three in the same accounts and the same fortnight is hard for one team to score fairly.

### Should a POC use production accounts?

Start with non-production accounts that mirror production and contain known issues. Add a production account only once the permission review in question 1 is complete and signed off.

### What success criteria should a cloud security POC have?

Three to five measurable outcomes agreed before it starts, for example: finds all planted issues, false-positive rate below an agreed level in the top 50, top three findings explained live, and a fix verified automatically on rescan.
:::

*Read next: [What is CNAPP](/learn/cnapp), [What is CSPM](/learn/cspm), and [how attack paths work](/learn/cloud-attack-path).*
`,
  },
  {
    slug: "dspm-implementation-checklist",
    title: "DSPM implementation checklist: a practical rollout for cloud data",
    category: "Data Security",
    tags: ["dspm","data","aws"],
    excerpt: "A step-by-step DSPM implementation checklist: inventory every data store, classify it, map who can reach it, and fix exposure in a sensible order.",
    author: "anup-yadav",
    date: "October 5, 2026",
    updated: "November 27, 2026",
    readTime: "6 min",
    body: `
**How do we roll out DSPM without boiling the ocean?** Inventory every data store, including the non-production copies. Label how sensitive each one is, and record how confident the label is. Map who and what can reach each sensitive store. Then fix in order of reachability, not in order of discovery. The seven steps below do exactly that, and the first one needs nothing but the cloud CLI you already have.

*Updated 27 November 2026: the Onam section now matches our current product facts (DSPM content scanning, and one unsourced claim removed). The checklist is tool-neutral until the last section.*

## The problem DSPM exists to solve

Cloud data does not stay where it was put. A single production database becomes read replicas, warehouse copies, nightly exports to object storage, a staging copy for testing, and a cache that outlived the feature it served. Each copy is created by a different team for a good reason, and each one inherits whatever access and encryption settings were convenient on the day.

Three things go wrong at once:

- **Nobody has a complete inventory.** The data stores the security team knows about are a subset of the ones that exist.
- **Sensitivity is unknown.** A bucket called \`exports-2024\` might hold marketing images or a full customer table.
- **Access is decided elsewhere.** Who can read a store is the product of identity policies, resource policies and network paths, none of which live next to the data.

DSPM brings those three together: what data you have, how sensitive it is, and who or what can reach it.

## How teams usually handle it today

Before a DSPM programme, data security is usually a mix of:

- A spreadsheet of "crown jewel" databases maintained by hand and out of date within a quarter.
- Per-service checks from the cloud provider: is this bucket public, is this volume encrypted.
- Periodic manual reviews of who has access to production data, often driven by a compliance deadline.

None of these is wrong. The gap is that each answers one question about one resource. Exposure is usually a combination: a store that is encrypted, private, and still readable by an over-privileged role that is itself reachable from the internet.

## The rollout checklist

Work through these in order. Each step makes the next one cheaper.

### 1. Define what "sensitive" means for you

Before scanning anything, agree on the categories you care about. Most organisations start with:

- Personal data (names, emails, national identifiers, dates of birth)
- Health data
- Payment card data
- Secrets and credentials stored as data (keys in config exports, tokens in logs)

Write down which regulations and contracts apply to each. That list decides your priorities later.

### 2. Inventory every data store, across every account

Cover object storage, managed relational databases, NoSQL stores, warehouses, data lakes, block and file volumes, and any SaaS data platforms you run. Include non-production accounts: test copies of production data are one of the most common places sensitive data ends up with weak controls.

Checklist for this step:

- Every cloud account and subscription is connected, including the ones outside production.
- Every region is covered, including ones you do not think you use.
- Each store has an owner, even if the first owner is "unknown, needs triage".

On AWS you can start the inventory for object storage with read-only CLI calls. List the buckets, then check each one's public access block and default encryption:

\`\`\`
aws s3api list-buckets --query "Buckets[].Name" --output text
aws s3api get-public-access-block --bucket <bucket-name>
aws s3api get-bucket-encryption --bucket <bucket-name>
\`\`\`

The public access block is the bucket-level setting only; AWS applies the most restrictive combination of the bucket and account settings, so check the account level too. Commands from the AWS CLI reference: [list-buckets](https://docs.aws.amazon.com/cli/latest/reference/s3api/list-buckets.html), [get-public-access-block](https://docs.aws.amazon.com/cli/latest/reference/s3api/get-public-access-block.html), [get-bucket-encryption](https://docs.aws.amazon.com/cli/latest/reference/s3api/get-bucket-encryption.html) (accessed 27 November 2026). Repeat per account; the same idea applies to databases and warehouses with their own list and describe calls.

### 3. Classify, and record your confidence

Classification can be done by reading contents or by reading metadata: names, tags, schemas, column names and configuration. Each has trade-offs. Content inspection is more precise but means a tool reads your data. Metadata classification is less intrusive and faster, but it can be wrong when names are vague.

Whatever approach you use, keep a confidence level on each label. A table with columns named \`ssn\` and \`dob\` is high confidence. A bucket called \`data-backup\` is not, and should be flagged for a human to confirm.

### 4. Map who can reach each sensitive store

This is the step most programmes skip, and it is the one that matters most. For each store labelled sensitive, answer:

- Which human users, roles and service accounts can read it?
- Which can write or delete?
- Is it reachable from the internet, directly or through a public endpoint?
- Are there cross-account or external principals in that list?

Access is rarely granted on the store itself. It comes through role policies, group memberships and trust relationships, so this step needs identity analysis as well as a resource check.

### 5. Check the basic controls on every sensitive store

For each sensitive store, verify:

- Encryption at rest is enabled, with a key you control where policy requires it.
- Encryption in transit is enforced.
- Public access is blocked unless there is a documented reason.
- Access logging is on, so you can answer "who read this?" after the fact.
- Retention and lifecycle rules match your data retention policy.
- The store is in a region your residency commitments allow.

### 6. Prioritise sensitive stores by exposure

You will find more issues than you can fix in a sprint. Rank them by combining sensitivity, reachability and identity:

1. Sensitive data reachable from the internet.
2. Sensitive data readable by identities that are themselves over-privileged or unused.
3. Sensitive data without encryption or logging.
4. Everything else.

### 7. Make it continuous

A one-off DSPM assessment is out of date within weeks. Set a cadence for re-classification, alert on new stores and on permission changes to sensitive ones, and track the trend as well as the current count.

## Common mistakes

- **Scanning production only.** Copies in development and test accounts are where weak controls live.
- **Treating classification as the finish line.** A labelled store with unknown access is still an unknown risk.
- **Fixing per bucket instead of per root cause.** If one template creates every export bucket, fix the template.
- **No owner.** A finding without an owner does not get fixed.

## How Onam approaches it

[Onam's Data Security engine](/platform/data-security) is its DSPM implementation. It inventories data stores across your connected clouds through read-only posture roles: object storage, managed databases and warehouses, streams, and self-hosted databases you onboard.

:::dataflow data-security
:::

**How it classifies (updated 26 and 27 November 2026).** By default, Onam labels each store from metadata: its name, description, tags and schema. Where you choose to adopt it, by deploying Onam's DSPM scanner in your own cloud account (AWS: S3, RDS and Aurora snapshots; Azure: Blob, Files, Azure SQL; Google Cloud: Cloud Storage, BigQuery, Cloud SQL) or the on-premises collector, it also reads samples of files and rows and classifies their contents with country-specific detectors. Content scanning is opt-in per tenant: nothing configured means nothing scanned. Without the scanner, a store whose names and tags say nothing gets no label until someone tags it.

Each store then carries the ways it can be reached: the grants that make it public, the other accounts its bucket policy lets in, the principals seen accessing it in the last 30 days, and the attack paths on the shared security graph that end at it. Alongside that you get encryption, logging, lifecycle and residency checks, and data lineage across up to 8 hops of replication, backup, ETL, streaming and export. Copies made by scripts are not visible today; only copies the cloud records are followed. The detail is in the [DSPM documentation](/docs/dspm/overview).

:::faq Frequently asked questions
### What is the first step of a DSPM rollout?
Agree what "sensitive" means for you, then inventory every data store in every account and region, including development and test copies. Classification without a complete inventory leaves the riskiest copies out.

### Does DSPM have to read our data to classify it?
No. Classification can work from metadata such as names, tags and schemas. Reading samples of contents is more precise. In Onam, content scanning happens only where you deploy its DSPM scanner or on-premises collector; otherwise labels come from metadata.

### How should DSPM findings be prioritised?
By exposure: sensitive data reachable from the internet first, then sensitive data readable by over-privileged or unused identities, then sensitive data without encryption or logging.
:::
`,
  },
  {
    slug: "dspm-best-practices",
    title: "DSPM best practices: 10 habits that keep cloud data safe after rollout",
    seoTitle: "DSPM Best Practices: 10 Rules for Cloud Data (2026)",
    category: "Data Security",
    tags: ["dspm","data-security","devsecops"],
    excerpt: "DSPM best practices for a first rollout and after: owners, label confidence, access mapping, following copies, fixing in the pipeline, and five numbers to track.",
    author: "anup-yadav",
    date: "November 28, 2026",
    readTime: "10 min",
    body: `
:::answer
DSPM best practices for a first rollout: agree what "sensitive" means before you scan, connect every account and region including test copies, give each sensitive store a named owner, map who can reach each store as well as how it is configured, and fix in order of exposure. After rollout, keep the confidence of each label visible, follow the copies, fix at the template, and track a few numbers over time.
:::

*This guide covers the habits that keep DSPM useful once it is running. For the step-by-step first rollout, see the [DSPM implementation checklist](/resources/blog/dspm-implementation-checklist); for the basics, see [What is DSPM?](/learn/dspm). It is tool-neutral until the last section, which describes Onam and is labelled.*

## What are DSPM best practices for a first rollout?

Five matter most in the first month:

1. **Write the sensitivity policy first.** Three or four categories (personal, health, payment, secrets), each tied to the regulation or contract that makes it matter.
2. **Connect everything, not just production.** Every account, subscription, project and region. Test environments loaded with production records are where weak controls tend to live.
3. **Name an owner for each sensitive store.** "Unknown, needs triage" is a fine first owner. No owner at all is not.
4. **Map access, not only settings.** A private, encrypted store that an over-privileged role can read is still exposed.
5. **Fix by exposure, not by the order you found things.** Sensitive data reachable from the internet comes first.

## DSPM best practices at a glance

| # | Practice | Why it matters | Sign it's working |
| --- | --- | --- | --- |
| 1 | A short, written sensitivity policy | Labels mean the same thing to every team | Every label maps to a policy category |
| 2 | Full coverage, including non-production | Copies outside production are where controls are weakest | New accounts and regions show up without a ticket |
| 3 | A named owner for each sensitive store | Findings without an owner don't get fixed | The share of sensitive stores with an owner goes up |
| 4 | A confidence level on every label | Vague names produce wrong labels | Low-confidence labels go to a person to confirm |
| 5 | Decide where content scanning runs | Privacy review, cost and trust | Scope written down and approved before it is switched on |
| 6 | Map access from the data's side | Exposure comes from identities and paths, not only the store's own settings | You can answer "who can read this table?" |
| 7 | Rank by sensitivity and reachability | You will find more than you can fix | The top of the list is reachable sensitive data |
| 8 | Follow the copies | Backups, replicas and exports often don't keep the source's controls | Each sensitive store shows where its copies are |
| 9 | Fix at the source, in the pipeline | One template can create a hundred exposed buckets | Repeat findings drop after a template fix |
| 10 | Track trends, not just counts | A falling total can hide new exposure | Five numbers reviewed every month |

## 1. Keep the sensitivity policy short and written down

Long classification schemes fail because nobody applies them the same way. Start with the categories your regulations and contracts actually name, and write one line for each: what it covers, why it matters, and who decides edge cases. Add categories later when a real case needs one.

## 2. Cover every account and region, and keep it that way

Coverage drifts. New accounts, new projects and new regions appear every quarter, and a DSPM programme that relies on someone remembering to connect them goes stale. Connect at the organisation level where your cloud allows it, so new accounts come in by default, and check regions you believe you don't use.

## 3. Give every sensitive store an owner

An owner is the person who can say "yes, this data should be here" or "delete it". Use the tags or labels your teams already apply, such as team or cost centre, to fill in most owners automatically, and send the rest to a triage queue with a deadline.

## 4. Record how confident each label is

A table with columns named \`ssn\` and \`date_of_birth\` is a confident label. A bucket called \`backup-old\` is a guess. Keep the confidence next to the label, send low-confidence labels to the owner to confirm, and don't let a guess drive an urgent ticket.

## 5. Decide where content scanning runs before you switch it on

Reading the contents of files and rows gives more precise labels than names and tags alone, but it is the part of DSPM your privacy and legal teams will ask about. Agree up front:

- Where the scanner runs: in your own account, or in the vendor's.
- Whether it samples or reads everything, and which stores are in scope.
- What leaves your account: labels and counts only, or matched values too.
- Who can see the results.

Write the answers down and get them approved. It is much easier than explaining them after the first scan.

## 6. Map access from the data's side

The useful question is not "what can this role do?" but "who can read this table?". For each sensitive store, list the identities that can read, write or delete it, any other accounts or external parties its policies let in, and whether it is reachable from the internet. Then compare what is granted with what is used: an identity that can read customer data but has not touched it in months is the cheapest fix you have. This is where DSPM meets [CIEM](/learn/ciem).

## 7. Rank by sensitivity and reachability

You will find more issues than you can fix in a sprint. A simple order works:

1. Sensitive data reachable from the internet.
2. Sensitive data readable by identities that are over-privileged or unused.
3. Sensitive data without encryption or access logging.
4. Everything else.

A reachable path to the data matters more than the severity of any single setting. That is [attack path analysis](/learn/cloud-attack-path) with the data store as the target.

## 8. Follow the copies

One production database becomes replicas, warehouse loads, nightly exports and a test copy. Each copy is made by a different team on a different day, with whatever settings were convenient. When a store is labelled sensitive, find its copies and treat them the same, and delete the ones nobody needs: a copy that no longer exists can't leak.

## 9. How does DSPM fit into DevSecOps?

Fix at the source. If one template creates every export bucket, fixing that template fixes every bucket it will ever create. In practice:

- **Declare sensitivity at creation.** Tag data stores with a classification and an owner in your infrastructure code.
- **Check in the pipeline.** A store tagged as restricted must have public access blocked, encryption on and logging on, or the change doesn't merge.
- **Confirm at runtime.** DSPM checks that what was declared is what is actually there, and flags stores that were never tagged.

A Terraform example for an S3 bucket:

\`\`\`hcl
resource "aws_s3_bucket" "customer_exports" {
  bucket = "example-customer-exports"
  tags = {
    data-classification = "restricted"
    owner               = "payments-team"
  }
}

resource "aws_s3_bucket_public_access_block" "customer_exports" {
  bucket                  = aws_s3_bucket.customer_exports.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}
\`\`\`

To list the S3 buckets tagged as restricted, with a read-only call:

\`\`\`
aws resourcegroupstaggingapi get-resources \\
  --resource-type-filters s3 \\
  --tag-filters Key=data-classification,Values=restricted \\
  --query "ResourceTagMappingList[].ResourceARN"
\`\`\`

The tagging API returns tagged resources, so compare its output with a full bucket list to find stores nobody has classified. Command from the AWS CLI reference: [get-resources](https://docs.aws.amazon.com/cli/latest/reference/resourcegroupstaggingapi/get-resources.html) (accessed 28 November 2026).

## 10. Track five numbers every month

Counts of findings go up when coverage grows, so they say little on their own. These five show whether the programme is working:

- The share of sensitive stores with a named owner.
- The number of sensitive stores reachable from the internet.
- The number of identities that can read sensitive data but have not used that access in the last 30 days.
- The median days from finding to fix for the top-priority group.
- The share of stores with no label or a low-confidence one.

## How long does a DSPM rollout take?

It depends less on the tool than on three things: how many accounts and regions you have, whether content scanning needs a privacy review first, and how quickly owners can be named. Connecting accounts and building the first inventory is usually the quick part. Confirming labels and cleaning up access take longer, because they need people. Plan it in phases: connect and inventory; classify and confirm; map access and fix the top of the list; then make it continuous.

## What DSPM capabilities does a cloud-first organisation need?

- Discovery across the clouds and accounts you run, including managed databases, warehouses and streams, not only object storage.
- Classification from metadata, with content scanning where you choose it, and a confidence level on each label.
- Access mapping joined to identity: who is granted access, and who has actually used it.
- Exposure context: public access, cross-account access, encryption, logging and data residency.
- Lineage, so copies of sensitive data are found and held to the same standard.
- A ranked list that puts reachable sensitive data first, with the fix for each item.

When you compare vendors, ask where scanning runs, what leaves your account, and whether copies are followed. Our [DSPM vendor guide](/resources/blog/cyera-competitors-dspm) quotes the main vendors on those points from their own sites.

## How Onam approaches it

[Onam's Data Security engine](/platform/data-security) is its DSPM. It inventories data stores across your connected clouds through read-only posture roles. By default it labels each store from metadata: its name, description, tags and schema. Where you choose to deploy Onam's DSPM scanner in your own cloud account (AWS: S3, RDS and Aurora snapshots; Azure: Blob, Files, Azure SQL; Google Cloud: Cloud Storage, BigQuery, Cloud SQL) or the on-premises collector, it also reads samples of files and rows and classifies their contents with country-specific detectors. Content scanning is opt-in per tenant: nothing configured means nothing scanned.

For practices 6 to 8, each store carries the ways it can be reached: the grants that make it public, the other accounts its policy lets in, the principals seen accessing it in the last 30 days, and the attack paths on the shared security graph that end at it. Data lineage follows copies across up to 8 hops of replication, backup, ETL, streaming and export. One limit: copies made by scripts are not visible today; only copies the cloud records are followed. The detail is in the [DSPM documentation](/docs/dspm/overview).

Want to see it on one of your accounts? [Request a demo](/request-demo).

:::faq Frequently asked questions
### What are the most important DSPM best practices?
Agree what "sensitive" means, cover every account including non-production, give each sensitive store an owner, map who can reach it, and fix in order of exposure. After that, follow the copies and fix problems in the templates that create stores.

### How does DSPM fit into DevSecOps?
Tag data stores with a classification and an owner in infrastructure code, block changes in the pipeline that leave a restricted store public, unencrypted or unlogged, and use DSPM at runtime to confirm the declared state and catch stores that were never tagged.

### Should a DSPM tool read the contents of our data?
It depends on how precise you need the labels to be. Metadata (names, tags, schemas) is less intrusive; reading sampled contents is more precise. Decide where the scanner runs, what it sends back and who can see results before switching it on.

### How do you measure whether DSPM is working?
Track trends rather than finding counts: owner coverage, sensitive stores reachable from the internet, unused access to sensitive data, time to fix the top-priority findings, and the share of stores with no confident label.
:::

*Read next: [DSPM implementation checklist](/resources/blog/dspm-implementation-checklist), [What is DSPM?](/learn/dspm), and [What is CIEM?](/learn/ciem).*
`,
  },
  {
    slug: "data-lineage-security-unencrypted-hops",
    title: "Is every hop our customer data takes encrypted? Data lineage security in practice",
    category: "Data Security",
    tags: ["dspm","data","encryption","aws"],
    excerpt: "Every bucket passes its encryption check, yet the data still lands somewhere unprotected. How data lineage security finds the weak hop in a pipeline.",
    author: "anup-yadav",
    date: "October 5, 2026",
    updated: "November 27, 2026",
    readTime: "6 min",
    body: `
**Is every hop our customer data takes encrypted, or only the places it starts and ends?** Check the route, not the resources. Follow each sensitive source through every copy, export and staging location, and compare encryption, access and lifecycle at each stop. The weak point is usually an intermediate extract nobody owns.

*Updated 27 November 2026: the Onam section now describes DSPM content scanning, which customers can adopt since 26 November.*

Here is the pattern. The source database is encrypted with a customer-managed key. The data lake it feeds is encrypted. The warehouse is encrypted. Every individual resource passes its encryption check. And yet, somewhere in the middle, a nightly job writes an intermediate extract to a staging location that has default settings, broad read access and no lifecycle rule. The data is sitting there in a form nobody intended.

No per-resource check will flag this as a data protection problem in context, because each resource is judged alone. The weakness is in the path. That is what data lineage security is about.

## What data lineage security means

Data lineage is the record of where data comes from, what transforms it, and where it ends up. Data teams have used lineage for years to debug pipelines and answer "where did this number come from?". Data lineage security applies the same idea to protection: for every route sensitive data takes, are the controls consistent from the first hop to the last?

The questions change from "is this bucket encrypted?" to:

- Where does data from this sensitive source end up?
- Is every hop along that route encrypted, at rest and in transit?
- Does access widen as data moves downstream?
- Does any hop cross a region or account boundary that your commitments do not allow?

## Why pipelines create exposure

Pipelines are built for correctness and speed. Consistent controls come second. The common causes:

- **Intermediate stores.** Staging buckets, temporary tables and export folders are created for one job and configured with whatever defaults applied.
- **Different owners per hop.** The application team owns the source, the data engineering team owns the transforms, the analytics team owns the destination. Each secures its own piece.
- **Access widens downstream.** Production databases are usually tightly controlled. Analytics destinations are designed to be read by many people. Sensitive columns that were never meant to leave the source travel with the rest.
- **Copies outlive their purpose.** A one-off migration or backfill leaves a full copy behind, and nothing deletes it.

## How teams handle it today

Most teams handle this partly, through a mix of:

- Data catalogue tools maintained by the data team, which describe lineage for analytics but rarely carry security context.
- Per-resource posture checks, which confirm each store is encrypted and private but do not connect them.
- Architecture reviews when a pipeline is first built, which are accurate on the day and drift afterwards.

The gap is the join. The data team knows the flow. The security team knows the controls. Nobody has both on one page, so the weak hop sits between two teams' responsibilities.

## A checklist for securing data flows

### Map the flows that carry sensitive data

- Start from the stores you have classified as sensitive rather than from every pipeline.
- For each, list the downstream destinations: replicas, exports, warehouse tables, lake partitions, caches, and SaaS destinations.
- Include scheduled jobs, event-driven functions and manual export processes. Manual exports are the ones most often forgotten.

### Check controls hop by hop

For each hop on a sensitive route:

- Encryption at rest is on, and the key policy is no weaker than at the source.
- Transport between hops is encrypted.
- Read access is no broader than the data's sensitivity justifies.
- Public access is blocked.
- Logging is enabled, so you can see who read the data at that hop.
- A retention rule exists, especially for staging and intermediate stores.

### Look for widening and crossing

- Flag any hop where the set of identities that can read the data grows sharply compared with the source.
- Flag any hop that moves data into another account, another cloud, or another region.
- Flag any hop that writes to a store with no owner.

### Grade the data route as well as the resources

Give each route a single risk grade based on its weakest hop. A route with four strong hops and one weak one is a weak route. Ranking by route rather than by store also cuts duplicate work: one finding about one flow, instead of separate tickets for each store it touches.

### Fix at the point of creation

Most weak hops are created by pipeline code or infrastructure templates. Fix the job definition or the template that creates the staging location as well as the instance of it you found today, or it will be recreated on the next run.

### Re-check after every pipeline change

New jobs, new destinations and new consumers change the route. Treat a new downstream destination for a sensitive source as something that should trigger a review.

## A short worked example

A customer table lives in an encrypted managed database. A nightly job exports it to an object storage folder, then loads it into a warehouse.

:::flow Customer table route, illustrative
Source database | encrypted, customer-managed key, app role only
Nightly export folder | default key, broad engineering role, no lifecycle rule
Warehouse | encrypted, analytics group
:::

| Hop | Encrypted at rest | Who can read | Lifecycle |
| --- | --- | --- | --- |
| Source database | Yes, customer-managed key | Application role | Backups per policy |
| Export folder | Yes, default key | Broad data engineering role | **None: every night's copy kept forever** |
| Warehouse | Yes | Analytics group | Per policy |

Every resource passes a basic encryption check. The route still has a problem: the export folder keeps every night's full copy forever, readable by more identities than the source. The fix is a lifecycle rule and a narrower role on the export location, made in the template that creates it. On AWS, you can see whether an export bucket has any lifecycle rule with one read-only call; a bucket with none returns a \`NoSuchLifecycleConfiguration\` error:

\`\`\`
aws s3api get-bucket-lifecycle-configuration --bucket <export-bucket>
\`\`\`

Command from the AWS CLI reference, [get-bucket-lifecycle-configuration](https://docs.aws.amazon.com/cli/latest/reference/s3api/get-bucket-lifecycle-configuration.html), accessed 27 November 2026.

## How Onam approaches it

Data lineage is part of [Onam's Data Security engine](/platform/data-security), its DSPM implementation. Onam links the relationships your cloud's configuration already records (replication, backup, ETL writes, streaming, export and import) into chains that start at the original source and follow each path up to eight hops. Every hop that crosses a region or an account is flagged, because those are the moments a copy leaves the controls on the original.

Each store in a chain carries its own DSPM checks (encryption, public access, logging, lifecycle) and its classification, so the route and the state of each stop on it can be read together. Lineage sees what configuration describes: copies made by scripts are not visible today, because a script with its own credentials leaves no relationship to follow. How chains are built is set out in the [lineage documentation](/docs/dspm/lineage).

*Update, 26 November 2026: classification is from metadata (names, tags, schema) by default. Where you choose to adopt it, by deploying Onam's DSPM scanner in your own cloud account or the on-premises collector, Onam also reads samples of files and rows and classifies their contents. Content scanning is opt-in per tenant; without it, Onam does not read data contents.*

:::faq Frequently asked questions
### What is data lineage security?
Applying data lineage, the record of where data comes from and where it ends up, to protection: checking that encryption, access and region controls stay consistent on every hop a sensitive dataset takes.

### Why do encrypted pipelines still leak data?
Because each resource is checked alone. Intermediate stores such as staging buckets and export folders are created for one job with default settings, and often keep copies longer and open them to more people than the source.

### How many hops does Onam follow?
Up to eight, starting at the original source, with every region or account crossing flagged.
:::
`,
  },
  {
    slug: "iac-security-scanning-fix-at-source",
    title: "Why does a fixed cloud finding come back? IaC security scanning that fixes the template",
    category: "Code Security",
    tags: ["code","iac","terraform","devsecops"],
    excerpt: "Console fixes are undone by the next terraform apply. A practical guide to IaC security scanning that traces cloud findings back to the template line.",
    author: "anup-yadav",
    date: "October 5, 2026",
    updated: "November 27, 2026",
    readTime: "6 min",
    body: `
**Why does a security finding we fixed in the console come back a week later?** Because the template that created the resource was never changed, so the next apply put the old setting back. Fix it in the infrastructure-as-code (IaC) source, scan templates before they deploy, and link runtime findings back to the code that made them.

*Updated 27 November 2026: Onam now links code findings to the cloud workload or image built from them, so the Onam section below has changed.*

An engineer gets a ticket: a storage bucket allows public access. They open the cloud console, turn public access off, and close the ticket. A week later the same finding is back. Nobody re-opened the bucket by hand. The next \`terraform apply\` recreated it exactly as the template describes it, because the template was never changed.

## Why console fixes do not stick

When infrastructure is managed as code, the code is the source of truth. Terraform, CloudFormation, Helm charts and Kubernetes manifests describe the desired state, and every apply pushes the cloud back towards that state. A manual change in the console is drift. Depending on how the resource is managed, the next deployment either reverts it silently or shows it as an unexpected diff that someone "fixes" by re-applying.

The result is a finding that keeps coming back, gets triaged again, and wears down trust in the security tool that keeps reporting it.

## What the fix looks like in Terraform

Turning public access off in the console changes the bucket, not the code. The lasting fix is a resource in the template:

\`\`\`
resource "aws_s3_bucket_public_access_block" "exports" {
  bucket = aws_s3_bucket.exports.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}
\`\`\`

The resource and its four arguments are from the Terraform AWS provider documentation, [aws_s3_bucket_public_access_block](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/s3_bucket_public_access_block) (accessed 27 November 2026). To see where the console and the code already disagree, run \`terraform plan -refresh-only\`, which reports changes made outside Terraform without proposing to change anything ([terraform plan](https://developer.hashicorp.com/terraform/cli/commands/plan), accessed 27 November 2026).

## What IaC security scanning does

IaC security scanning evaluates infrastructure templates against security policy before anything is created. Typical checks include:

- Storage with public access or without encryption.
- Network rules open to \`0.0.0.0/0\` on sensitive ports.
- Databases without encryption, backups or deletion protection.
- Identity policies with wildcard actions or resources.
- Kubernetes workloads running privileged, as root, or with host mounts.
- Logging turned off on services that should be audited.

Scanning can run in three places, and mature teams use all three:

1. **In the editor or pre-commit**, so the engineer sees the issue while writing the code.
2. **In the pull request**, so the reviewer sees it and the pipeline can gate on it.
3. **Against the plan**, so what is checked is what will change, including values from variables and modules.

## How teams handle it today

The usual starting point is a standalone IaC scanner added to CI. It helps, but three gaps show up quickly:

- **Different rules in code and in the cloud.** The IaC scanner and the runtime posture tool each have their own policy set. A template passes in CI and the resource it creates fails in production, or the reverse, and engineers stop trusting either.
- **No link back from runtime.** When a runtime finding appears, nobody can say which repository, file and resource block created it, so the fix lands in the console again.
- **Everything fails the build.** The first scan of an existing repository finds hundreds of issues. If the pipeline blocks on all of them, the gate is disabled within weeks.

## A checklist for IaC security that holds

### Coverage

- All IaC formats in use are scanned: Terraform, CloudFormation, Helm, raw Kubernetes manifests, and any others your teams use.
- Modules and shared templates are scanned at their source, since one bad module spreads to every consumer.
- Scans run on every pull request, not only on the main branch.

### Policy

- One policy set for code and for runtime, so a pass in CI means the same thing as a pass in production.
- Every rule has a clear explanation and an example of the compliant configuration.
- Exceptions are recorded with a reason and an expiry. Nobody deletes the rule to get past it.

### Gating

- Gate on newly introduced findings. Work the existing backlog separately, on a schedule.
- Start with a small set of high-severity rules as blocking. Add more as the backlog shrinks.
- Make the gate's output readable in the pull request, with the file and line.

### Provenance

- Every runtime finding on an IaC-managed resource records which repository, template and resource block created it.
- Tickets for those findings go to the code owner, not to whoever has console access.
- The ticket asks for a code change. A console-only fix on a managed resource is treated as incomplete.

### Verification

- After the code fix merges and deploys, the runtime finding is re-evaluated and closes on evidence.
- If the finding reappears, it is flagged as a regression, and the provenance shows which change brought it back.

## Handling the backlog

The first full scan of a mature codebase is usually discouraging. Some practical ways through it:

- Group findings by module or template. One shared module is often responsible for a large share of them.
- Fix the modules first. Every consumer improves on its next apply.
- Leave findings in abandoned or archived code until last, or retire that code.
- Track the trend of new findings per week. That number should fall first, and it is the one that shows the gate is working.

## How Onam approaches it

[Onam's Code Security engine](/platform/code-security) checks Terraform in a repository as part of every scan, alongside static analysis in 13 languages, dependency analysis, secret detection and CI workflow files (GitHub Actions, GitLab CI, Bitbucket Pipelines and Azure Pipelines). The template checks use Code Security's own rules; the posture engine checks what is deployed.

**New since 26 November 2026: the link back from runtime.** Code findings now link to the cloud workload or image built from them, with the method and confidence of the match shown. IaC matches are labelled as suggestions, because a template-to-resource match is an inference. Terraform findings are fixed by prompt, like all code findings.

Onam runs pull-request checks and comments on GitHub, GitLab and Bitbucket, and can gate a merge on new findings only. For static-analysis findings in application code, [AI Code Fix](/platform/ai-code-fix) can rewrite the affected file on a separate branch for review; nothing merges itself. See [CI usage](/docs/code-security/ci).

:::faq Frequently asked questions
### What is IaC security scanning?
Checking infrastructure templates such as Terraform against security policy before anything is created, so a public bucket or an open security group is caught in the pull request rather than in production.

### Why does a fixed cloud finding come back?
The resource is managed as code and the code still describes the old setting, so the next apply recreates it. Change the template, not only the console.

### How do I find drift between Terraform and the cloud?
Run \`terraform plan -refresh-only\`. It shows what changed outside Terraform without proposing changes.
:::
`,
  },
  {
    slug: "ci-cd-security-gates-delta-gating",
    title: "How do we add a CI/CD security gate engineers do not switch off?",
    category: "Code Security",
    tags: ["code","ci-cd","devsecops"],
    excerpt: "Security gates that fail every build get switched off. How to design CI/CD security gates around new findings, clear output and an exception path.",
    author: "anup-yadav",
    date: "October 5, 2026",
    updated: "November 27, 2026",
    readTime: "6 min",
    body: `
**How do we add a security gate to CI that engineers do not switch off?** Block only on findings the change introduces, start with a short list of high-confidence rules, put the reason in the pull request, and give people a recorded exception path. A gate that blocks on three-year-old findings will be made "non-blocking just for now" within a week, and then nobody reads it.

*Updated 27 November 2026: the Onam section now matches our current product facts; two claims we could not source were removed.*

## What a security gate is for

A gate is a pipeline step that can stop a change from merging or deploying when it introduces a security problem. It usually combines several kinds of scanning:

- **Static analysis (SAST)** of application source, for issues such as injection, unsafe deserialisation and hard-coded credentials.
- **Software composition analysis (SCA)** of dependencies, including transitive ones, for known vulnerabilities.
- **IaC scanning** of Terraform, CloudFormation, Helm and Kubernetes manifests, for misconfiguration before it is deployed.
- **Secret detection**, for keys and tokens committed to source or pipeline configuration.
- In some pipelines, **dynamic testing (DAST)** of a running build in a test environment.

The gate's job is narrow: stop new problems from entering. It is not the place to fix every problem that already exists.

## Why gates get bypassed

The reasons are predictable:

- **They block on old findings.** An engineer changing one line is blocked by an issue introduced three years ago in a file they did not touch.
- **They are noisy.** A dependency scan that returns hundreds of findings ranked only by CVSS gives no way to tell which ones matter.
- **The output is unreadable.** A link to an external dashboard, rather than the file, line and reason in the pull request.
- **There is no exception path.** When a finding is a false positive or an accepted risk, the only way through is to disable the step.
- **They are slow.** A gate that adds a long wait to every pull request gets moved to a nightly job, where it no longer gates anything.

## How teams handle it today

The common patterns, roughly in order of maturity:

1. **Report-only scanning**, with results in a dashboard nobody checks.
2. **Blocking on critical severity only**, which helps but still blocks on pre-existing criticals.
3. **Baseline-and-diff**, where existing findings are recorded as a baseline and only new findings block.
4. **Context-aware gating**, where the decision also considers whether the affected code or workload is reachable and exposed in production.

Most teams get real value from moving from step 2 to step 3. Step 4 is where noise drops further.

## A checklist for a gate that stays on

### Scope the decision to the change

- Block only on findings introduced by this change. Pre-existing findings go to a backlog with owners and a schedule.
- Keep the baseline honest: findings in the baseline still need tracking and fixing, just not in this pull request.

### Start small, then tighten

- Begin with a short list of blocking rules: high-confidence, high-impact issues such as committed secrets, critical injection flaws, and public storage or open admin ports in IaC.
- Run the rest in report-only mode and promote rules to blocking once their false positive rate is known.
- Allow different policies per repository or branch where risk genuinely differs, with the security team owning the policy.

### Make the output actionable

- Show findings in the pull request, with file, line, rule and a short explanation.
- Include a compliant example or a suggested fix where possible.
- For dependency findings, show the version that resolves the issue.

### Add context to dependency findings

- Prefer reachability over presence: does your code call the vulnerable function at all?
- Consider exploitation signals such as EPSS and the CISA Known Exploited Vulnerabilities list alongside CVSS.
- Consider runtime context: is the workload that ships this package internet-reachable, and what identity does it run as?

### Provide an exception path

- Allow a finding to be marked as a false positive or accepted risk, with a reason and an approver.
- Give exceptions an expiry date so they are reviewed.
- Keep exceptions visible to the security team.

### Keep it fast

- Run incremental scans on the changed files where the scanner supports it. In a pull request job, Git gives you that list directly:

\`\`\`
git diff --name-only --diff-filter=ACMR origin/main...HEAD
\`\`\`

The three-dot form compares the branch with the point where it left \`main\`, and \`--diff-filter=ACMR\` keeps added, copied, modified and renamed files ([git diff](https://git-scm.com/docs/git-diff), accessed 27 November 2026).

- Run heavier scans, such as full DAST, on a schedule or before release, not on every commit.

### Measure the gate itself

- Track new findings introduced per week, findings blocked, exceptions granted, and time to fix the backlog.
- If exceptions climb, the policy is too strict or the rules are noisy. Fix the policy rather than letting the gate be bypassed.

## How Onam approaches it

[Onam's Code Security engine](/platform/code-security) brings static analysis (13 languages, 835 rules Onam wrote itself), dependency analysis, Terraform checks and secret detection into the same platform as its cloud posture. Code findings link to the cloud workload or image built from them, with the method and confidence shown, which is the runtime context step 4 above asks for.

On gating, Onam can block a merge on new findings only, and it runs pull-request checks and comments on GitHub, GitLab and Bitbucket. A pipeline can also start a scan itself, read the findings and decide ([CI usage](/docs/code-security/ci)). That gives you the baseline-and-diff pattern directly: existing findings stay in the backlog while new ones are stopped at the pull request.

For static-analysis findings, [AI Code Fix](/platform/ai-code-fix) can rewrite the affected file and push it to a separate branch for your team to review; nothing merges itself.

:::faq Frequently asked questions
### What is delta gating in CI/CD security?
Recording existing findings as a baseline and blocking a change only on findings it introduces. Old findings go to a backlog with owners and dates.

### Which findings should block a build first?
High-confidence, high-impact ones: committed secrets, critical injection flaws, and public storage or open admin ports in IaC. Run the rest in report-only mode until their false-positive rate is known.

### Should a security gate scan every file on every commit?
No. Scan the changed files in the pull request and run heavier scans, such as full DAST, on a schedule or before release.
:::
`,
  },
  {
    slug: "ai-sast-remediation-fix-branch",
    title: "AI SAST remediation: what an AI code fix should and should not do",
    category: "Code Security",
    tags: ["code","sast","ai","remediation"],
    excerpt: "AI can draft fixes for SAST findings, but it should never merge its own code. A practical look at safe AI SAST remediation, with a review checklist.",
    author: "anup-yadav",
    date: "October 5, 2026",
    updated: "November 27, 2026",
    readTime: "6 min",
    body: `
**Can we let AI fix our SAST findings?** Let it draft, never ship. A safe AI code fix changes only the flagged lines, is grounded in the rule's own guidance, lands on a separate branch, and goes through the same review and tests as any other change. Below: the design rules, a review checklist, and what a good fix diff looks like.

*Updated 27 November 2026: this post now includes our older post "AI-powered cloud remediation", which redirects here, and names the model Onam's AI Code Fix uses.*

Static analysis tools are good at finding problems and poor at getting them fixed. Turning each finding into a correct code change is still a developer's job, and that is where the backlog grows. AI drafting helps, and it can also introduce subtle bugs or a false sense that something is fixed.

## Why SAST findings do not get fixed

The barriers are rarely about whether a finding is real. They are about effort and context:

- **The fix needs the whole file.** A SQL injection on one line may need a change to how a query helper is called, an import, or a parameter list elsewhere in the file.
- **The developer is not the author.** Findings land on whoever owns the repository now, who may never have seen the code.
- **Guidance is generic.** "Use parameterised queries" is correct and still leaves the actual change to be worked out for this codebase, in this language, with this library.
- **Many findings, one file.** A legacy file can carry several findings at once, and fixing them one by one produces conflicting changes.

## What AI can reasonably do

A language model given the right context can draft a plausible fix for many common SAST rule types: injection, unsafe use of cryptographic functions, hard-coded credentials, insecure deserialisation and similar. The quality depends heavily on what it is given:

- **The full file**, not a snippet, so it can see imports, helper functions and code style.
- **All the findings in that file at once**, so the changes are consistent.
- **The rule's own guidance**: what the issue is, the recommended fix, and a compliant example in the same language.

What AI should not do is decide on its own that a change is correct and ship it. A model can produce code that compiles, looks right and changes behaviour in a way only a test or a reviewer will catch.

## Design principles for safe AI code fixes

### Treat the AI fix as a proposal for review

The fix should arrive as a branch or a diff that goes through your normal review and CI process. Nothing should merge or deploy itself.

### Fix only what was flagged

The instruction to the model should be explicit: change the listed issues and nothing else, keep variable names, indentation and style, and do not add imports unless the fix requires them. Small, focused diffs are reviewable. Large rewrites are not.

### Ground the model in rule metadata

Pass the rule's recommendation and a compliant example in the target language. This narrows the model towards the known-good pattern instead of improvising.

### Respect suppressions

Findings already marked as false positives should be skipped, so the tool does not keep "fixing" code that was reviewed and accepted.

### Handle credentials carefully

A tool that writes to your repository needs a credential with write access. It should be passed per request, never stored or logged, and scoped to the repository being fixed.

### Fall back gracefully

When the model is unavailable or returns nothing useful, the developer should still get the rule's guidance and compliant example, rather than nothing.

## A review checklist for AI-generated fixes

Before merging any AI-drafted fix, check:

- The diff touches only the lines needed to address the listed findings.
- The fix uses the safe pattern the rule describes, such as parameterised queries rather than escaping input by hand.
- No new dependencies or imports were added without a reason.
- Error handling and return values are unchanged unless the fix requires it.
- Existing tests pass, and there is a test that covers the fixed path.
- A re-scan of the branch no longer reports the original findings.
- A re-scan does not report new findings introduced by the change.
- The change has a human reviewer who understands the code, not only the security rule.

## Rolling it out

- Start with one or two repositories and the rule types that produce the most findings.
- Track how many AI-drafted fixes are merged as-is, merged after edits, or rejected. That ratio tells you where the tool helps.
- Keep severity filters in mind: running AI fixes on critical and high findings first keeps review effort where it matters.

## What a good AI fix looks like

For a hard-coded database password, a good fix branch carries the same file with the literal replaced by an environment-variable lookup, and nothing else changed. Illustrative Python diff:

\`\`\`
-    conn = psycopg2.connect(host=DB_HOST, user="app", password="s3cr3t-prod")
+    conn = psycopg2.connect(host=DB_HOST, user="app", password=os.environ["DB_PASSWORD"])
\`\`\`

If the diff also renames variables, reorders imports or reformats the file, reject it: the reviewer can no longer see the security change. (\`os.environ\` is Python's standard mapping of environment variables, [os.environ](https://docs.python.org/3/library/os.html#os.environ), accessed 27 November 2026.)

## How Onam approaches it

[Onam's AI Code Fix](/platform/ai-code-fix) works on the findings produced by its static analysis scanner. It rewrites static-analysis findings only; library (dependency) and live-app (DAST) findings are not rewritten, because there is no source line of yours to change.

| Step | What happens |
| --- | --- |
| Select | You choose the scan and which severities to fix. Findings your team marked as false positives are left out. |
| Group | Findings are grouped by file, so every issue in one file is fixed in a single pass. |
| Ground | The model receives the whole file, every finding in it, and the rule's guidance: the recommendation, plus a compliant example in the same language where one exists. |
| Constrain | The model is told to fix only the listed issues and keep indentation, names and style unchanged. |
| Hand over | Corrected files are committed to a fix branch named after the scan and pushed for review. Nothing merges and nothing deploys on its own. |

**Data handling.** For AI Code Fix, the affected file is sent to a language model (Mistral). Only files with findings are sent. The Git token needed to push the branch is passed per request and is not stored or logged. Each finding's outcome is recorded with a status, so you can see which were patched on the branch and which were not. If AI generation is not available, findings still carry the rule's explanation and compliant example as guidance.

:::faq Frequently asked questions
### Is it safe to let AI fix SAST findings?
Yes, if the AI only proposes: a separate branch, a small diff limited to the flagged issues, and the same review and tests as any other change. Never let a generated fix merge itself.

### Which model does Onam's AI Code Fix use?
Mistral. The affected file, the findings in it and the rule guidance are sent to it; only files with findings are sent.

### Can AI Code Fix fix vulnerable dependencies?
No. It rewrites static-analysis findings in your source only. Dependency and live-app findings carry guidance instead.
:::
`,
  },
  {
    slug: "cloud-access-review-checklist",
    title: "How do we run a cloud access review that removes access? A checklist",
    category: "Identity",
    tags: ["identity","ciem","aws"],
    excerpt: "Most cloud access reviews are a spreadsheet nobody answers. A practical checklist for reviewing cloud entitlements, including machine identities.",
    author: "anup-yadav",
    date: "October 5, 2026",
    updated: "November 27, 2026",
    readTime: "6 min",
    body: `
Once a quarter, someone exports a list of users and their roles, splits it by team, and emails each manager a spreadsheet with a column headed "Still needed? Y/N". Most rows come back "Y". Some do not come back at all. The spreadsheet is filed as audit evidence, and the access stays exactly as it was.

**How do we run a cloud access review that actually removes access?** Review effective permissions next to recent usage, start with shadow admins and external access, give reviewers concrete outcomes (keep, reduce, remove, defer with a date), and record each decision as a state that expires. "Still needed? Y/N" changes nothing; evidence and states do.

*Updated 27 November 2026: Onam's identity analysis now covers more clouds, so the Onam section has changed.*

## Why cloud access reviews are harder than they look

Access reviews were designed for applications with a handful of roles and a list of human users. Cloud accounts break that model in several ways:

- **Most identities are not people.** Service accounts, function execution roles, instance profiles, pod identities and managed identities often outnumber human users, and none of them has a manager to ask.
- **Attached is not effective.** What an identity can do depends on its policies, group memberships, permission boundaries, organisation-level guardrails and the roles it can assume. A reviewer looking at the attached policy names sees only part of it.
- **Access crosses accounts.** A role in one account may be assumable from another, or by an external party. That access does not appear in the target account's user list at all.
- **Reviewers lack evidence.** Asking "is this still needed?" without showing whether the access has been used invites a reflexive yes.
- **Nothing tracks the outcome.** A "no" in a spreadsheet does not remove anything. Someone has to turn it into a change, and that step is often lost.

## What a good review needs to answer

For each identity in scope, the reviewer should be able to see:

1. Who or what is this identity, and who owns it?
2. What can it effectively do, after all policies and role chains are resolved?
3. What has it used recently?
4. Can it reach admin-level permissions, directly or through a chain of roles?
5. Can anyone outside this account or organisation use it?
6. Has it been active at all?

With those answers on the page, most decisions become obvious.

## A checklist for cloud access reviews

### Before the review: set scope and ownership

- Include every cloud account and subscription, not only production.
- Include non-human identities explicitly. Give each one an owning team, since there is no line manager to ask.
- Assign an owner to every identity. Identities with no identifiable owner are a finding in their own right.
- Define the usage window you will use as evidence, and confirm the activity logs that cover it are enabled.

### Prioritise what gets reviewed first

You cannot review everything with the same care. Put these at the top:

- **Identities that can reach admin without holding an admin role**, often called shadow admins, usually through a chain of role assumptions or a permission such as the ability to pass a role to a service.
- **External and cross-account access** to privileged roles in production.
- **Zombie identities**: users, roles and keys with no recent activity at all.
- **Privileged identities without MFA.**
- **Identities with a large gap** between what they are granted and what they use.

### During the review: give reviewers evidence

On AWS you can produce the usage evidence for one role yourself with two read-only IAM calls. The first starts a report of when each service was last used; the second reads it:

\`\`\`
aws iam generate-service-last-accessed-details --arn arn:aws:iam::<account-id>:role/<role-name>
aws iam get-service-last-accessed-details --job-id <job-id-from-the-first-command>
\`\`\`

Services the role is allowed to use but has never called are the first candidates to remove. Commands from the AWS CLI reference: [generate-service-last-accessed-details](https://docs.aws.amazon.com/cli/latest/reference/iam/generate-service-last-accessed-details.html) and [get-service-last-accessed-details](https://docs.aws.amazon.com/cli/latest/reference/iam/get-service-last-accessed-details.html), accessed 27 November 2026.

- Show effective permissions rather than policy names.
- Show recent usage next to granted permissions, so the gap is visible.
- Show why the identity was flagged, if it was.
- Offer concrete outcomes rather than yes or no: keep, reduce to a suggested policy, remove, or defer with a reason.

### Record access decisions as states

Each identity should end the review in a clear state, for example:

- **Reviewed**: access confirmed as appropriate.
- **Needs remediation**: access should change, with a ticket or change attached.
- **Deferred**: a decision is postponed, with a reason and a date.
- **Pending**: not yet reviewed, and visible as such.

States make the review measurable. You can see what was decided, what is outstanding and what changed since last quarter.

### After the review: close the loop

- Turn every "needs remediation" decision into a change in IAM, ideally a reduced policy based on observed usage rather than a manual edit.
- Remove zombie identities and stale keys, after confirming nothing depends on them.
- Re-check after the change, so the review evidence reflects what is in place now.
- Keep the review record, with decisions and reasons, as audit evidence.

### Between reviews: keep it continuous

- Alert on new privileged grants and new cross-account trust to production.
- Re-flag identities that become inactive.
- Shorten the cycle for the highest-risk identities rather than reviewing everything quarterly.

## Common mistakes

- **Reviewing humans only.** Machine identities often hold the broadest standing access.
- **Approving by default.** Without usage evidence, reviewers say yes.
- **Ignoring database grants.** An identity with no cloud IAM path to production data can still hold a standing grant inside the database.
- **Treating the review as the outcome.** The outcome is reduced access. The review is how you get there.

## How Onam approaches it

[Onam's CIEM engine](/platform/ciem) resolves effective permissions for users, roles and service accounts from the posture inventory, walking policies, group memberships, conditions, explicit denies and cross-account trust. Machine identities such as Lambda execution roles, instance profiles, CI/CD roles over OIDC and Kubernetes service accounts are analysed alongside users.

**Which clouds get what (updated 27 November 2026):**

| Capability | Clouds |
| --- | --- |
| Shadow-admin detection | AWS, Azure, Google Cloud and Kubernetes |
| Unused access (granted compared with used, over a 30-day window) | AWS and Google Cloud, with cloud audit logs flowing into Onam; other clouds show granted access only |
| Escalation paths | AWS assume-role chains up to 12 hops; Google Cloud service-account impersonation chains up to 4 hops |
| Access reviews | AWS, with a risk score from usage; Azure and Google Cloud, opened from high or critical escalation findings, using granted access |

On AWS, an identity whose risk score reaches 60 is put up for review, and a review decision expires after 90 days, so "keep" is never permanent. Every identity in a review carries a state (pending, needs remediation, reviewed or deferred), and the finding that triggered the review stays attached, so the reviewer can see why it was flagged.

:::faq Frequently asked questions
### How often should cloud access be reviewed?
Quarterly is common for audits, but the useful pattern is continuous: re-review an identity when its permissions or its usage change, and let every "keep" decision expire.

### What should a cloud access review look at first?
Shadow admins (identities that can reach admin through a chain), external and cross-account access to privileged roles, zombie identities, privileged identities without MFA, and the largest gaps between granted and used permissions.

### Which clouds does Onam run access reviews on?
AWS, with a usage-based risk score; Azure and Google Cloud, opened from high or critical escalation findings and based on granted access.
:::

For the background on CIEM itself, see [CIEM vs IAM security](/resources/blog/ciem-vs-iam-security).
`,
  },
  {
    slug: "wiz-alternatives",
    title: "Wiz.io alternatives & competitors 2026: 8 compared, with public pricing",
    seoTitle: "Wiz Alternatives 2026: 8 Competitors Compared, With Prices",
    category: "Buyer's Guide",
    tags: ["cnapp","cspm","vendor-list"],
    excerpt: "Wiz alternatives and competitors in 2026: Orca, Cortex Cloud, Defender for Cloud, CrowdStrike, Tenable, SentinelOne, Sysdig, FortiCNAPP. Own-site quotes, prices.",
    author: "anup-yadav",
    date: "September 15, 2026",
    updated: "November 28, 2026",
    readTime: "12 min",
    body: `
*Updated 28 November 2026: Wiz competitors grouped by type. 27 November 2026: Onam's own figures and free plan. Vendor read dates are in the Corrections note. Onam sells a cloud security platform and is on this list; where we mention it, it is labelled. How the list was built is at the end.*

## The short answer

Wiz.io alternatives worth comparing in 2026 include **Orca Security**, **Palo Alto Networks Cortex Cloud** (formerly Prisma Cloud), **Microsoft Defender for Cloud**, **CrowdStrike Falcon Cloud Security**, **Tenable Cloud Security**, **SentinelOne Singularity Cloud Security**, **Sysdig Secure** and **Fortinet's Lacework FortiCNAPP**. Orca, like Wiz, is agentless first with an optional runtime sensor (source: orca.security/platform, re-checked 7 October 2026). Defender for Cloud has a free foundational tier (source: learn.microsoft.com, Defender for Cloud overview, accessed 14 September 2026). Choose by your clouds, your current security vendor and whether you need runtime blocking.

## Wiz.io alternatives and competitors at a glance

Each cell in the deployment and ranking columns is what the vendor's own page says, on the date shown further down. "Best fit" is our view. Pricing says only what is public.

| Platform | Best fit, in our view | Deployment, as the vendor describes it | Ranking, as described | Public pricing |
| --- | --- | --- | --- | --- |
| Orca Security | Teams that want Wiz's agentless-first shape from another vendor | Agentless SideScanning; optional Orca Sensor | Dynamic scoring and attack path analysis | Ask for a quote |
| Cortex Cloud (Palo Alto) | Estates standardised on Palo Alto | Agentless scanning plus lightweight runtime agents | Connects vulnerabilities, misconfigurations, identities and exposure | Ask for a quote |
| Defender for Cloud | Azure-centred estates | Agentless connectors for AWS and GCP; Defender for Endpoint for servers | Secure score; attack paths in the paid Defender CSPM plan | Published; foundational CSPM is free |
| CrowdStrike Falcon Cloud Security | Teams already running the Falcon sensor | Agent and agentless | Adversary intelligence and graph context | Ask for a quote |
| Tenable Cloud Security | Tenable vulnerability management customers | Integrates with AWS, Azure, GCP; in-account scanning add-on | Toxic combinations, attack path visualisations | Ask for a quote |
| SentinelOne Singularity Cloud Security | SentinelOne endpoint customers | Not stated on the page we read; ask | "Verified, exploitable risk" | Ask for a quote |
| Sysdig Secure | Container and Kubernetes-heavy teams that want runtime depth | Agentless posture plus an agent | Runtime insights with cloud context | Ask for a quote |
| Lacework FortiCNAPP (Fortinet) | Fortinet network estates | Not stated on the page we read; ask | Attack path visualisation | Ask for a quote |
| Onam Security (us) | Multi-cloud estates including OCI, Alibaba or IBM Cloud; teams that want risk in money | Read-only cloud roles for posture; agentless workload scanning in your account | FAIR-style loss estimate per finding, raised on attack paths | $20 per unit a month, CIEM and DSPM included; free plan up to 25 units ([pricing](/pricing)) |

## Top Wiz competitors by type

Wiz's competitors fall into five groups. Which group fits you depends mostly on what you already run.

| Type | Wiz competitors | Why a team picks this type |
| --- | --- | --- |
| Agentless-first CNAPP | Orca Security | The same agentless-first shape as Wiz, from a different vendor |
| Endpoint and network vendors' cloud platforms | CrowdStrike Falcon Cloud Security, SentinelOne Singularity Cloud Security, Palo Alto Networks Cortex Cloud, Fortinet Lacework FortiCNAPP | Extends an agent, console and contract the team already has |
| Cloud providers' own tools | Microsoft Defender for Cloud, AWS Security Hub | Often already licensed; Defender's foundational CSPM is free |
| Runtime-first and exposure platforms | Sysdig Secure, Tenable Cloud Security | Runtime insight, or cloud findings in the same queue as vulnerability management |
| Open source and newer platforms | Prowler (open source), Onam Security (us) | Lower cost, published prices, or clouds beyond the big three (OCI, Alibaba Cloud, IBM Cloud) |

AWS Security Hub and Prowler are not in the detailed eight below. Their prices are on our [CSPM public pricing](/resources/blog/cspm-tools-public-pricing) list.

## Why teams look for a Wiz alternative

People search for Wiz alternatives for ordinary reasons. A renewal quote landed. Google completed its acquisition of Wiz in March 2026, and some buyers with a cloud-neutrality policy want to re-check their vendor mix; Google has said Wiz will keep supporting other clouds. A second or third cloud arrived. The security team wants a ranking the finance team can read. Someone decided that runtime blocking matters, or that nothing more should be installed on workloads.

None of those is a verdict on Wiz. They are questions, and the honest way to answer them is to put the same questions to every platform on the list, including Wiz and including us.

## First, be clear what you would be replacing

Wiz describes its platform as "Built for cloud and AI, Wiz AI-APP is the platform to secure your AI applications from code to runtime." On prioritisation it promises "A single list of prioritized issues of toxic combinations of cloud and AI risk that have a high probability of being exploited." On deployment: "Wiz connects in minutes via API and achieves full coverage across cloud and AI resources", and "Runtime protection from the Wiz Sensor stops threats and provides deep, real-time threat detection." Source: wiz.io/platform, re-checked 7 October 2026. Wiz does not publish list prices; its pricing page describes packages called Wiz One and Wiz Go plus à la carte options, quoted on request (wiz.io/pricing, 7 October 2026).

Two things in that description matter for a shortlist. The ranking unit is a prioritised list of combined risks, and runtime coverage comes from a sensor. Neither is a weakness. They are design choices, and the alternatives below make different ones.

## Eight Wiz competitors, in their own words

### 1. CrowdStrike Falcon Cloud Security

CrowdStrike calls it "The most complete CNAPP with unified agent and agentless protection, from code to cloud." On prioritisation: "CrowdStrike enriches cloud risk detections with adversary intelligence and graph-based context, enabling you to prioritize exploitable exposures and prevent breaches." Source: crowdstrike.com/platform/cloud-security, re-checked 23 November 2026.

- **Best for, in our view:** organisations already running the Falcon sensor on endpoints, where cloud runtime protection extends an agent the operations team knows.
- **Trade-off to check:** which protections need the sensor deployed, and what a workload without it receives.
- **Ask them:** how a posture finding is ranked when no adversary intelligence applies to it.

### 2. Cortex Cloud (Palo Alto Networks)

If your shortlist says Prisma Cloud, check which product name is on the quote. Palo Alto says "Cortex Cloud goes beyond traditional CNAPP solutions by unifying application security, cloud posture management and runtime defense in one platform." On prioritisation: "By connecting vulnerabilities, misconfigurations, identities and exposure risks, the platform identifies the issues that matter most". On deployment: "Cortex Cloud combines agentless scanning for cloud asset discovery, posture management and risk assessment with lightweight runtime agents for continuous threat monitoring and active protection." Source: paloaltonetworks.com/cortex/cloud, re-checked 23 November 2026.

- **Best for, in our view:** estates standardised on Palo Alto, where one commercial relationship covers network, endpoint and cloud.
- **Trade-off to check:** which workloads the runtime agents must reach, and who owns that rollout.
- **Ask them:** what a workload without the agent receives, and how existing Prisma Cloud contracts map to Cortex Cloud.

### 3. Lacework FortiCNAPP (Fortinet)

Fortinet's page says "FortiCNAPP provides unmatched visibility and context to simplify securing everything from code to cloud", and on attack paths: "Quickly visualize complex relationships between entities, risks, and threats to gain deeper insight into potential attack paths." The page names AWS, Azure, Google Cloud and private clouds. Source: fortinet.com/products/forticnapp, accessed 15 September 2026.

- **Best for, in our view:** Fortinet estates that want cloud posture from the vendor already in the network.
- **Trade-off to check:** the deployment model is not stated on that page, so confirm agent or agentless per workload type.
- **Ask them:** what unit the ranking is denominated in.

### 4. Microsoft Defender for Cloud

Microsoft describes Defender for Cloud as "a Cloud Native Application Protection Platform (CNAPP), which is a unified solution that combines multiple cloud security tools to protect applications across their entire lifecycle." Posture is summarised by Secure score, which will "Summarize your security posture based on the security recommendations." For other clouds: "Connect to your multicloud environments by using agentless methods for CSPM insight and CWPP protection", with connectors for AWS and GCP. Server protection comes "through Microsoft Defender for Endpoint." Source: learn.microsoft.com, Defender for Cloud overview, accessed 14 September 2026.

- **Best for, in our view:** Azure-centred estates, where it is frequently already licensed and native integration depth is hard for any third party to match.
- **Trade-off to check:** foundational CSPM is free, while attack path analysis and the cloud security graph sit in the paid Defender CSPM plan, which Microsoft prices publicly per billable resource (azure.microsoft.com, Defender for Cloud pricing, 7 October 2026).
- **Ask them:** how AWS and GCP resources are treated relative to Azure ones.

### 5. Orca Security

Orca's page says "Orca Security is the complete Cloud Security Platform that detects, prioritizes, and remediates security risks and compliance issues across your cloud estate." Prioritisation is "Dynamic scoring & attack path analysis." Deployment is "Agentless scanning across every workload" through SideScanning, with "Runtime observability & protection" from the Orca Sensor. Source: orca.security/platform, re-checked 7 October 2026.

- **Best for, in our view:** the closest architectural neighbour to Wiz on this list, agentless first with an optional runtime sensor, for teams that want that shape from a different vendor.
- **Trade-off to check:** what the sensor adds over SideScanning, and on which workloads you would need it.
- **Ask them:** how a finding on one cloud is ranked against a finding on another. For a direct Wiz vs Orca evaluation, use our [POC question list](/resources/blog/wiz-vs-orca-poc-questions).

### 6. SentinelOne Singularity Cloud Security

SentinelOne's page says Singularity Cloud Security will "Unify posture, runtime, and data protection into a single platform", and on prioritisation: "Verified, exploitable risk replaces theoretical findings. Fix what actually matters, early, before it reaches production." Source: sentinelone.com/platform/cloud-security, accessed 7 October 2026.

- **Best for, in our view:** organisations already running SentinelOne on endpoints.
- **Trade-off to check:** the page we read does not state the deployment model, so ask which parts need an agent.
- **Ask them:** how "verified" is established for a finding, and whether you can see that evidence.

### 7. Sysdig Secure

Sysdig calls itself "The real-time cloud defense platform for teams who will not compromise on security." On prioritisation: "Sysdig prioritizes risk by combining runtime insights with cloud context to focus your team on what's truly exploitable." On deployment: "Our agentless approach delivers comprehensive visibility into your cloud security posture, complemented by a scalable, performant agent." Source: sysdig.com/platform/secure, accessed 7 October 2026.

- **Best for, in our view:** container and Kubernetes-heavy teams that want runtime insight to drive prioritisation.
- **Trade-off to check:** which prioritisation signals depend on the agent being deployed.
- **Ask them:** what the ranking looks like for accounts where the agent is not running.

### 8. Tenable Cloud Security

Tenable positions the product to "Prevent cloud breaches and reduce cloud risk by closing gaps that misconfigurations, risky entitlements, and vulnerabilities create across multi-cloud and hybrid environments." On prioritisation: "Identify toxic combinations of risk first, with clear attack path visualizations and remediation workflows most likely to result in material damage." It "integrates with all major cloud providers (AWS, Azure, GCP)", and in-account scanning is available as an add-on where "the data never leaves the environment." Source: tenable.com/products/tenable-cloud-security, accessed 15 September 2026.

- **Best for, in our view:** organisations already using Tenable for vulnerability management who want cloud posture in the same exposure view.
- **Trade-off to check:** which scanning mode is in the base product and which is the add-on.
- **Ask them:** how cloud findings rank against on-premises vulnerabilities in one queue.

### And Onam Security (that is us)

${ONAM_AT_A_GLANCE}

${ONAM_PRICES}

- **Best for, in our view:** estates that run OCI, Alibaba Cloud or IBM Cloud alongside AWS, Azure or GCP, and teams that need to rank risk in money for a board.
- **The honest gap:** we have no public reference customers yet, and no live runtime enforcement. API-based posture scanning cannot see inside a running process. If inline blocking is what you are buying, buy it from someone above who sells it.
- **Ask us:** the same questions as everyone else. Our answers are on the record on the [Onam vs Wiz](/compare/onam-vs-wiz) page.

## How to choose a Wiz alternative

Start from your own situation before looking at the feature grid:

- **You are Azure-first and already pay for Microsoft security.** Price Defender CSPM before anything else; it may already be part of what you own.
- **You run CrowdStrike, SentinelOne or Palo Alto on endpoints and network.** Their cloud products extend an agent and a console your team already operates. Test the cloud posture side as hard as the runtime side.
- **You want Wiz's architecture from a different vendor.** Put Orca against Wiz in the same accounts, in the same two weeks.
- **Containers and Kubernetes are most of your estate and runtime matters most.** Shortlist the runtime-first platforms, such as Sysdig.
- **You run more than the big three clouds, or the board wants risk in money.** That is the case we built Onam for; test us against the incumbent.

Then score every finalist on the same seven questions:

| Question | Why it separates platforms |
| --- | --- |
| How many clouds get first-class treatment? | Every vendor says multi-cloud. Ask for the per-cloud rule breakdown, not the headline. |
| Is the analysis cross-cloud, or per-cloud silos side by side? | A path that crosses a cloud boundary is invisible to anything that analyses each cloud separately. |
| What does onboarding grant, and what needs an agent? | Deployment friction predicts coverage. Whatever needs a rollout will not reach the whole estate. |
| What unit is the ranking denominated in? | A score ranks findings against each other. A money figure ranks them against everything else you fund. |
| Does it connect findings across engines? | The chain that reaches data is usually four ordinary findings in a row. |
| Is compliance evidence continuous or point-in-time? | Point-in-time evidence means you are audit-ready one day a quarter. |
| Does coverage span code to runtime? | A console fix that the Terraform re-creates on the next deploy is not a fix. |

## Run the shortlist as a two-week POC

Pick two vendors plus the incumbent. Give each read-only access to the same non-production accounts that you know have real problems. Compare what each ranks first, what unit that ranking is expressed in, and how many of the top findings are the same problem seen from different angles. Our [CNAPP POC question list](/resources/blog/wiz-vs-orca-poc-questions) has the full set of questions, grouped by week.

If you want to include us, start on the free plan, or ask for the free audit scan and we will run it against one account. If the attack paths we surface are noise, tell us. That is more useful to us than a signature.

## How this list was built

- Each vendor is quoted from its own public page, verbatim, with the address and the date. If the page changes, the quote is out of date, not wrong, and we will fix it when told.
- Nothing here says what any product cannot do. We did not test them. "Trade-off to check" means a design choice stated on the vendor's own page that you should confirm fits you, not a gap.
- No ranking. Alternatives are listed alphabetically, with our own entry last.
- Corrections go to hello@onamsecurity.com and we apply them.

:::faq Frequently asked questions
### What are the best Wiz alternatives in 2026?

The alternatives covered here for Wiz are Orca Security, Palo Alto Networks Cortex Cloud, Microsoft Defender for Cloud, CrowdStrike Falcon Cloud Security, Tenable Cloud Security, SentinelOne Singularity Cloud Security, Sysdig Secure and Lacework FortiCNAPP. "Best" depends on your clouds, your existing security vendor and whether you need runtime blocking; run the same POC against two or three of them.

### Who are Wiz's main competitors?

In cloud security posture and CNAPP, platforms that compete with Wiz include Orca Security, Palo Alto Networks (Cortex Cloud), Microsoft (Defender for Cloud), CrowdStrike, Tenable, SentinelOne, Sysdig and Fortinet. Aqua Security, Check Point and newer platforms such as Onam sell in the same category. Orca is agentless first, with an optional runtime sensor (source: orca.security/platform, re-checked 7 October 2026).

### What is a cheaper alternative to Wiz?

Wiz does not publish list prices, so any price comparison starts with a quote. Of the platforms here, Microsoft publishes Defender for Cloud pricing and its foundational CSPM tier is free (source: learn.microsoft.com, Defender for Cloud overview, accessed 14 September 2026), Prowler is an open-source posture scanner, and Onam publishes $20 per unit a month with CIEM and DSPM included, and has a free plan of up to 25 units plus a free one-time audit scan ([pricing](/pricing)). The other pages we read showed no list prices. Cheaper only helps if it covers what you need, so compare tools on the same accounts.

### What is the difference between Wiz and Orca?

On their own pages, both describe agentless scanning with an optional runtime sensor (the Wiz Sensor and the Orca Sensor) and attack-path-based prioritisation. The differences that matter show up in your own accounts, so test both side by side; see [Wiz vs Orca: what to ask in a POC](/resources/blog/wiz-vs-orca-poc-questions).

### Is there a free alternative to Wiz?

Microsoft's foundational CSPM tier in Defender for Cloud is free, open-source scanners such as Prowler cover posture checks for the main clouds, and Onam has a free plan of up to 25 units with API-based scanning only (CSPM, CIEM, API-based DSPM and AI-SPM). None of these is a like-for-like replacement for a full CNAPP, so compare what each covers.

### How much does Wiz cost?

Wiz does not publish list prices. Its pricing page describes the Wiz One and Wiz Go packages plus à la carte options, priced by quote. Ask every vendor the same question: what unit the price grows with, and what is an add-on.

### Is Wiz owned by Google?

Yes. Google completed its acquisition of Wiz in March 2026. Google has said Wiz will continue to support other clouds, including AWS, Azure and Oracle Cloud.
:::

## Corrections

Last updated 27 November 2026 (Onam's own figures and free plan). Cortex Cloud and CrowdStrike were re-read on 23 November 2026; Wiz, Orca, SentinelOne and Sysdig on 7 October 2026; the others on the dates shown. Every statement about another vendor is a quotation from that vendor's own public page. If any of it is wrong or out of date, including anything about us, email hello@onamsecurity.com and it will be corrected.

*Read next: [Best CSPM tools in 2026](/resources/blog/best-cspm-tools), [Prisma Cloud alternatives](/resources/blog/prisma-cloud-alternatives), [Orca Security alternatives](/resources/blog/orca-security-alternatives), [Which CSPM tools have public pricing](/resources/blog/cspm-tools-public-pricing), and [what a CNAPP is](/learn/cnapp).*
`,
  },
  {
    slug: "best-cspm-tools",
    title: "Best CSPM tools 2026: 9 compared in vendors' own words, with public pricing",
    seoTitle: "Best CSPM Tools 2026: 9 Compared, With Public Prices",
    category: "Buyer's Guide",
    tags: ["cspm","cnapp","vendor-list"],
    excerpt: "The best CSPM tools of 2026 side by side: Wiz, Orca, Defender for Cloud, Cortex Cloud, CrowdStrike, Tenable, SentinelOne, Sysdig. How to choose, and who publishes prices.",
    author: "anup-yadav",
    date: "September 15, 2026",
    updated: "November 27, 2026",
    readTime: "12 min",
    body: `
*Updated 27 November 2026: Onam's own figures and free plan. Onam sells a cloud security platform and is on this list; where we mention it, it is labelled. Every other tool is described in its vendor's own words, with the page and the date, and nobody is scored.*

## The short answer

Looking for the best CSPM tools in 2026? The tools compared here are **Wiz**, **Orca Security**, **Microsoft Defender for Cloud**, **Palo Alto Networks Cortex Cloud**, **CrowdStrike Falcon Cloud Security**, **Tenable Cloud Security**, **SentinelOne Singularity Cloud Security** and **Sysdig Secure**, with Onam as a newer option. Most are sold as CNAPPs. Pick by your clouds, your current security vendor and whether you need runtime blocking.

## What a CSPM tool is, in one paragraph

Cloud security posture management checks the configuration of your cloud estate against rules, continuously, and tells you where it is wrong: the public bucket, the role with wildcard permissions, the database with no encryption, the security group open to the world. A longer explanation is on our [What is CSPM](/learn/cspm) page, and how CSPM sits inside a wider platform is on [What is CNAPP](/learn/cnapp).

## The best CSPM tools of 2026 at a glance

Deployment and ranking are what each vendor's own page says, on the date read. "Best fit" is our view. Pricing says only what is public.

| Tool | Best fit, in our view | Deployment, as described | Ranking, as described | Public pricing |
| --- | --- | --- | --- | --- |
| Cortex Cloud | Palo Alto estates | Agentless scanning plus lightweight runtime agents | Connects vulnerabilities, misconfigurations, identities and exposure | Ask for a quote |
| Falcon Cloud Security | Falcon endpoint customers | Agent and agentless | Adversary intelligence and graph context | Ask for a quote |
| Defender for Cloud | Azure-centred estates | Agentless connectors for AWS and GCP; Defender for Endpoint for servers | Secure score; attack paths in the paid Defender CSPM plan | Published; foundational CSPM is free |
| Orca Security | Agentless-first teams | Agentless SideScanning; optional Orca Sensor | Dynamic scoring and attack path analysis | Ask for a quote |
| Singularity Cloud Security | SentinelOne endpoint customers | Not stated on the page we read | "Verified, exploitable risk" | Ask for a quote |
| Sysdig Secure | Container and Kubernetes-heavy teams | Agentless posture plus an agent | Runtime insights with cloud context | Ask for a quote |
| Tenable Cloud Security | Tenable VM customers | Integrates with AWS, Azure, GCP; in-account scanning add-on | Toxic combinations, attack path visualisations | Ask for a quote |
| Wiz | Almost any shortlist; the category reference point | API connection; Wiz Sensor for runtime | "Prioritized issues of toxic combinations" | Packages quoted on request |
| Onam Security (us) | Estates beyond the big three clouds; risk in money | Read-only roles for posture; agentless workload scanning in your account | FAIR-style loss estimate, raised on attack paths | $20 per unit a month, CIEM and DSPM included; free plan up to 25 units ([pricing](/pricing)) |

## How to evaluate CSPM tools: five criteria that still separate them

Every tool on this list finds misconfigurations. That stopped being a differentiator years ago. Five things still separate them.

1. **Depth per cloud.** The headline rule count hides whether your third cloud gets the same engine as your first. Ask for the per-cloud breakdown.
2. **A single graph or several silos.** A path that starts in one cloud and ends in another is invisible to a tool that analyses each cloud on its own. See [cloud attack paths](/learn/cloud-attack-path).
3. **Deployment.** What onboarding grants, and which features need an agent or sensor. Anything that needs a rollout reaches part of the estate.
4. **The ranking unit.** Severity labels rank findings against each other. Business impact, ideally in money, ranks them against everything else the company could fund. See [cloud risk quantification](/learn/cloud-risk-quantification).
5. **Continuous compliance evidence.** Evidence generated when someone clicks export is evidence for one day a quarter.

## The CSPM tools worth shortlisting in 2026

### 1. Cortex Cloud (Palo Alto Networks)

Palo Alto says "Cortex Cloud goes beyond traditional CNAPP solutions by unifying application security, cloud posture management and runtime defense in one platform." On prioritisation: "By connecting vulnerabilities, misconfigurations, identities and exposure risks, the platform identifies the issues that matter most". On deployment: "Cortex Cloud combines agentless scanning for cloud asset discovery, posture management and risk assessment with lightweight runtime agents for continuous threat monitoring and active protection." Source: paloaltonetworks.com/cortex/cloud, re-checked 23 November 2026.

- **Best for:** estates already on Palo Alto for network and endpoint.
- **Check:** which workloads the agent must reach. If you were quoted Prisma Cloud, ask which product name applies.

### 2. CrowdStrike Falcon Cloud Security

CrowdStrike calls Falcon Cloud Security "The most complete CNAPP with unified agent and agentless protection, from code to cloud." On prioritisation: "CrowdStrike enriches cloud risk detections with adversary intelligence and graph-based context, enabling you to prioritize exploitable exposures and prevent breaches." Source: crowdstrike.com/platform/cloud-security, re-checked 23 November 2026.

- **Best for:** organisations already running the Falcon sensor on endpoints.
- **Check:** which protections need the sensor, and what posture-only accounts receive.

### 3. Microsoft Defender for Cloud

Microsoft's documentation describes it as "a Cloud Native Application Protection Platform (CNAPP), which is a unified solution that combines multiple cloud security tools to protect applications across their entire lifecycle", with cloud security posture management as one of three core components. Secure score will "Summarize your security posture based on the security recommendations." For AWS and GCP: "Connect to your multicloud environments by using agentless methods for CSPM insight and CWPP protection." Source: learn.microsoft.com, Defender for Cloud overview, accessed 14 September 2026.

- **Best for:** Azure-centred estates, where it is often already licensed.
- **Check:** foundational CSPM is free; attack path analysis and the cloud security graph are in the paid Defender CSPM plan, which Microsoft prices publicly per billable resource (azure.microsoft.com, Defender for Cloud pricing, 7 October 2026).

### 4. Orca Security

"Orca Security is the complete Cloud Security Platform that detects, prioritizes, and remediates security risks and compliance issues across your cloud estate." Prioritisation: "Dynamic scoring & attack path analysis." Deployment: "Agentless scanning across every workload" through SideScanning, with an optional Orca Sensor for "Runtime observability & protection." Source: orca.security/platform, re-checked 7 October 2026.

- **Best for:** teams that want agentless-first posture with a runtime sensor available when they need it.
- **Check:** what the sensor adds over SideScanning for your workloads.

### 5. SentinelOne Singularity Cloud Security

SentinelOne's page says the platform will "Unify posture, runtime, and data protection into a single platform", and "Verified, exploitable risk replaces theoretical findings. Fix what actually matters, early, before it reaches production." Source: sentinelone.com/platform/cloud-security, accessed 7 October 2026.

- **Best for:** organisations already on SentinelOne for endpoints.
- **Check:** the deployment model is not stated on that page; ask which parts need an agent.

### 6. Sysdig Secure

"The real-time cloud defense platform for teams who will not compromise on security." On prioritisation: "Sysdig prioritizes risk by combining runtime insights with cloud context to focus your team on what's truly exploitable." On deployment: "Our agentless approach delivers comprehensive visibility into your cloud security posture, complemented by a scalable, performant agent." Source: sysdig.com/platform/secure, accessed 7 October 2026.

- **Best for:** container and Kubernetes-heavy teams that want runtime insight to drive prioritisation.
- **Check:** which prioritisation signals depend on the agent.

### 7. Tenable Cloud Security

Tenable's page positions the product to "Prevent cloud breaches and reduce cloud risk by closing gaps that misconfigurations, risky entitlements, and vulnerabilities create across multi-cloud and hybrid environments." Prioritisation: "Identify toxic combinations of risk first, with clear attack path visualizations and remediation workflows most likely to result in material damage." It "integrates with all major cloud providers (AWS, Azure, GCP)", and in-account scanning is available as an add-on where "the data never leaves the environment." Source: tenable.com/products/tenable-cloud-security, accessed 15 September 2026.

- **Best for:** organisations already using Tenable for vulnerability management.
- **Check:** which scanning mode is base product and which is the add-on.

### 8. Wiz

Wiz describes its platform as "Built for cloud and AI, Wiz AI-APP is the platform to secure your AI applications from code to runtime", promising "A single list of prioritized issues of toxic combinations of cloud and AI risk that have a high probability of being exploited." Deployment: "Wiz connects in minutes via API and achieves full coverage across cloud and AI resources", with "Runtime protection from the Wiz Sensor." Source: wiz.io/platform, re-checked 7 October 2026. Google completed its acquisition of Wiz in March 2026.

- **Best for:** almost any shortlist. It set the reference point for agentless, graph-based cloud security, and the category largely follows its shape. Our [Onam vs Wiz](/compare/onam-vs-wiz) page says where it is stronger than us.
- **Check:** which capabilities sit in the Wiz One and Wiz Go packages and which are à la carte (wiz.io/pricing). Looking at other options? See [Wiz alternatives in 2026](/resources/blog/wiz-alternatives).

### 9. Onam Security (that is us)

${ONAM_AT_A_GLANCE}

${ONAM_PRICES}

- **Best for:** estates running OCI, Alibaba Cloud or IBM Cloud alongside the big three, and teams that need risk in money for a board.
- **The honest gap:** we have no public reference customers yet, and no live runtime enforcement. API-based posture scanning cannot see inside a running process. If inline blocking is a requirement, one of the tools above sells it and we do not.

## How to choose a CSPM tool

Match the shortlist to your situation first:

| If this is you | Start your shortlist with |
| --- | --- |
| Azure-first, already paying for Microsoft security | Defender for Cloud, then one independent platform to compare |
| Standardised on Palo Alto, CrowdStrike, SentinelOne or Tenable | That vendor's cloud product, plus one independent platform |
| You want an agentless-first platform from an independent vendor | Wiz and Orca, side by side |
| Containers and Kubernetes dominate, runtime matters most | A runtime-first platform such as Sysdig, plus one posture-first platform |
| You run OCI, Alibaba Cloud or IBM Cloud, or need risk in money | Include Onam and ask every vendor to demo those clouds |
| Small team, tight budget | Start with a free option (Defender foundational CSPM, open-source Prowler, or Onam's free plan of up to 25 units) before buying |

Then run a two-week proof of concept. Connect three tools to the same non-production accounts you know have real problems, and compare what each ranks first, in what unit, and how many of the top findings are the same problem viewed from different angles. Our [CNAPP POC question list](/resources/blog/wiz-vs-orca-poc-questions) gives you the questions to ask in each week.

If you want Onam in that three, start on the free plan or ask for the free audit scan. If the paths we surface are noise, say so.

## How this list was built

Vendors' own public pages, quoted verbatim, with the address and the date read. No claims about what any product cannot do, because we did not test them. "Check" lines are design choices stated on the vendor's own page that you should confirm fit you. Alphabetical order, with our own entry last. Corrections to hello@onamsecurity.com.

:::faq Frequently asked questions
### What is the best CSPM tool in 2026?

There is no single best tool for every estate. Wiz, Orca Security, Microsoft Defender for Cloud, Cortex Cloud, CrowdStrike Falcon Cloud Security, Tenable Cloud Security, SentinelOne and Sysdig are the tools this guide covers. Pick by your clouds, your existing security vendor and whether you need runtime protection, then prove it in a POC on your own accounts.

### What is the difference between CSPM and CNAPP?

CSPM checks cloud configuration against rules. A CNAPP bundles CSPM with workload protection, identity (CIEM), data security, code scanning and often runtime detection on one platform. Most tools on this list are sold as CNAPPs. More on [what a CNAPP is](/learn/cnapp).

### Agentless or agent-based CSPM: which is better?

Posture management itself works through cloud provider APIs and needs no agent. Agents or sensors add runtime visibility and blocking inside running workloads. Most vendors now offer both; the question is which features you lose on workloads where the agent is not deployed.

### Which CSPM tool is best for multi-cloud?

Every vendor says multi-cloud. Ask for the per-cloud rule breakdown, a live demo on your second and third clouds, and whether attack paths can cross from one cloud to another.

### Are there free CSPM tools?

Yes. Microsoft's foundational CSPM tier in Defender for Cloud is free, Prowler is an open-source posture scanner, and Onam has a free plan of up to 25 units with API-based scanning only. Free options usually stop short of attack paths and full compliance coverage, so compare what is included.

### How long does a CSPM deployment take?

Connecting an account through a read-only role is usually quick for any of these tools; reaching your whole estate takes as long as your change process for granting that role across every account. Measure time to a complete inventory in your own POC rather than relying on vendor claims.
:::

## Corrections

Last updated 27 November 2026 (Onam's own figures and free plan). Wiz, Orca, SentinelOne and Sysdig were read on 7 October 2026; the others on the dates shown. Every statement about another vendor is a quotation from that vendor's public page. If anything is wrong or out of date, including anything about us, email hello@onamsecurity.com and it will be corrected.

*Read next: [Which CSPM tools have public pricing](/resources/blog/cspm-tools-public-pricing), [Wiz alternatives](/resources/blog/wiz-alternatives), [Prisma Cloud alternatives](/resources/blog/prisma-cloud-alternatives), [Orca Security alternatives](/resources/blog/orca-security-alternatives), the [comparison pages](/compare), and [What is CSPM](/learn/cspm).*
`,
  },
  {
    slug: "cdr-behavioral-threat-detection",
    title: "We run GuardDuty. What would we still miss in cloud threat detection?",
    category: "Threat Detection",
    tags: ["threat-detection","cdr","aws","logging"],
    excerpt: "Which logs to switch on, one attack traced from the first CloudTrail line to an incident, and what correlation and baselines add to GuardDuty. With honest limits.",
    author: "anup-yadav",
    date: "July 15, 2026",
    updated: "November 27, 2026",
    readTime: "6 min",
    body: `
**We run GuardDuty. What would we still miss, and what does it take to catch it?** Mostly the attacks built from legitimate calls: stolen credentials used slowly, a role assumed the way your own engineers assume it, an admin role created by a pipeline identity. Catching those needs the right logs switched on, then detection that looks at the order of events and at each identity's normal behaviour, not only at single known-bad events. Keep GuardDuty; this post is about what sits around it.

*Rewritten 27 November 2026. The earlier version was titled "Beyond GuardDuty" and showed an out-of-date screenshot. It now says which logs to switch on, traces one attack from the first log line to an incident, and states Onam's limits. Every AWS command below is from the AWS CLI reference, read on 27 November 2026.*

## Step 1: are the logs there at all?

No detection, ours or anyone's, sees an event that was never logged. On AWS, check four sources. All four commands are read-only.

\`\`\`
aws cloudtrail describe-trails --query "trailList[].[Name,IsMultiRegionTrail]" --output table
aws ec2 describe-flow-logs --query "FlowLogs[].[ResourceId,FlowLogStatus]" --output table
aws eks describe-cluster --name <cluster-name> --query "cluster.logging.clusterLogging"
aws guardduty list-publishing-destinations --detector-id <detector-id>
\`\`\`

What you want to see:

| Source | Good looks like | Why it matters |
| --- | --- | --- |
| CloudTrail | A multi-Region trail | Every API call by every identity, the raw material for detection |
| VPC flow logs | An entry, status \`ACTIVE\`, for each VPC you care about | Network evidence: who talked to what |
| EKS control-plane logs | \`audit\` and \`authenticator\` in a block with \`"enabled": true\` | Who did what inside the cluster, and which IAM identity they signed in as |
| GuardDuty export | A destination of type \`S3\` with status \`PUBLISHING\` | GuardDuty findings in a place other tools can read |

Get the detector ID from \`aws guardduty list-detectors\`. Sources: [describe-trails](https://docs.aws.amazon.com/cli/latest/reference/cloudtrail/describe-trails.html), [describe-flow-logs](https://docs.aws.amazon.com/cli/latest/reference/ec2/describe-flow-logs.html), [eks describe-cluster](https://docs.aws.amazon.com/cli/latest/reference/eks/describe-cluster.html), [list-publishing-destinations](https://docs.aws.amazon.com/cli/latest/reference/guardduty/list-publishing-destinations.html), [list-detectors](https://docs.aws.amazon.com/cli/latest/reference/guardduty/list-detectors.html).

## Step 2: one attack, from the first log line to an incident

A pattern that appears in published cloud intrusion write-ups, shown as the CloudTrail events it leaves:

:::flow One stolen key, seven days (illustrative)
Day 1: discovery | ListBuckets, GetAccountAuthorizationDetails from a developer key
Day 3: pivot | ListRolePolicies, then AssumeRole into the CI/CD role
Day 7: escalation | CreateRole and AttachRolePolicy with admin rights, by the CI/CD role
Incident | one actor, ordered steps, inside a time window
:::

**Day 1.** The attacker has a developer's access key, from phishing or a key committed to a public repository. They list resources and read IAM policies. Every call is legitimate. No threat-intelligence indicator fires, because the source address is new and clean.

**Day 3.** The developer's identity can call \`iam:ListRolePolicies\`. The attacker finds a CI/CD role that can deploy stacks and calls \`sts:AssumeRole\`, the same call the developer makes for manual deployments.

**Day 7.** Using the CI/CD role, the attacker creates a new role with administrator access. It looks like ordinary pipeline work.

No single event is malicious on its own. What gives it away is the order and the actor: discovery, then a role assumption, then an admin role created by the assumed identity. In ATT&CK terms that is Valid Accounts: Cloud Accounts (T1078.004), then Cloud Infrastructure Discovery (T1580), then account manipulation to keep the access.

## Step 3: detection that reads order and behaviour

Onam's CDR engine reads the cloud audit logs you already produce and judges them at three levels:

| Level | Approach | In the example above |
| --- | --- | --- |
| L1 | Rules over single events | Each call alone: low or no severity |
| L2 | Correlation scenarios: ordered steps by one actor within a time window | Discovery, then AssumeRole, then an admin role created: one scenario |
| L3 | Statistical baselines per identity and account | An admin role grant and a jump in the identity's session count, against its own recent history |

L3 judges a metric only once enough daily history exists, so a new identity is not flagged just for having no past. Each L3 finding carries the metric, today's value and the baseline it was compared with.

Events are also checked against open threat-intelligence lists (botnet command-and-control addresses, Spamhaus DROP, phishing domains, with Tor exit nodes as context). A hit raises the alert's severity or raises its own alert.

All of this lands in one **Threats** area with five views: Overview, Incidents, Detections, Coverage and Threat intelligence. **Coverage** shows, per account, which logs Onam reads and which you still need to switch on. Onam never turns logging on for you.

## What Onam reads, and what it does not do

:::ledger
yes: What Onam reads
no: What Onam does not do
+ Cloud audit logs such as CloudTrail, Azure Activity Log and Google Cloud Audit Logs
+ Entra ID sign-in and audit logs, Defender for Cloud alerts, RDS and Azure SQL database audit logs and EKS authenticator logs, where they are exported
+ GuardDuty findings, read from your S3 export
+ Network flow logs on AWS, Azure and Google Cloud
- Response is guidance only: Onam does not quarantine roles, revoke sessions or block IP addresses
- Reading GuardDuty findings straight from the GuardDuty API is not generally available; Onam reads the S3 export
- Flow logs are not read on OCI, Alibaba Cloud or IBM Cloud
- DNS query logs are not a general CDR source yet
- Load-balancer, WAF, CloudFront and S3 access logs are read as context; Onam does not alert on web traffic patterns
:::

If automated containment through EventBridge or Lambda is why you run GuardDuty, keep it: Onam will tell you what to do, not do it for you.

## What to expect in the first weeks

- **Week one: noise.** L1 rules start as soon as logs are read. The first findings are usually configuration patterns that look like threats: pipelines creating roles during provisioning, functions calling APIs across Regions.
- **Tuning.** Suppress legitimate patterns with a reason and an expiry date. Aim for an alert volume one person can review each day.
- **Once history exists.** L3 baselines start judging. Expect maintenance windows and irregular but legitimate identities first; each needs a decision.

:::faq Frequently asked questions
### Is GuardDuty enough for cloud threat detection?
It catches known-bad infrastructure and documented attack signatures well. It is weaker against attacks made of legitimate calls in an unusual order. Keep it, export its findings, and add detection that correlates events by actor and time.

### Which logs do I need for cloud threat detection on AWS?
At least a multi-Region CloudTrail trail, VPC flow logs for the VPCs that matter, EKS audit and authenticator logs for your clusters, and GuardDuty findings exported to S3.

### Does Onam block attackers automatically?
No. Response is guidance only. Onam does not quarantine roles, revoke sessions or block IP addresses.

### Does Onam switch on logging for me?
No. The Coverage view shows which logs Onam reads and which you need to switch on, per account. Onam never turns logging on for you.
:::
`,
  },
  {
    slug: "aws-misconfigurations-first-scan",
    title: "Which five AWS misconfigurations should we check first? Commands and fixes",
    category: "CSPM",
    tags: ["cspm","aws","misconfiguration"],
    excerpt: "Five read-only AWS CLI checks, each with its fix: public S3 bucket policies, IMDSv1, public RDS snapshots, open admin ports and CloudTrail gaps.",
    author: "anup-yadav",
    date: "July 10, 2026",
    updated: "November 27, 2026",
    readTime: "5 min",
    body: `
**Which AWS misconfigurations should we check before anything else?** Five, because each one turns a small mistake into a breach: S3 buckets that are public through a policy, EC2 instances that still accept IMDSv1, RDS snapshots shared with every AWS account, security groups open to the internet on admin ports, and CloudTrail that does not cover every Region. Each check below is a read-only AWS CLI command you can run in a few minutes, with its fix.

*Rewritten 27 November 2026. The earlier version listed the same five without commands or fixes. Every command below is from the AWS CLI reference, linked under each check and read on 27 November 2026. We make no claim about how often these appear; we have not published data on that.*

**Before you start.** The checks need only read permissions such as \`Describe\`, \`Get\` and \`List\` (the AWS managed \`SecurityAudit\` policy covers them). The fixes change things, so run them through your normal change process, and in Terraform if Terraform owns the resource. EC2, RDS and CloudTrail checks are per Region: add \`--region <region>\` and repeat.

## 1. Is any S3 bucket public through its policy?

Blocking public ACLs is not enough; a bucket policy can still grant \`s3:GetObject\` to everyone. Check the account-level Block Public Access first, then ask S3 whether a bucket's policy makes it public:

\`\`\`
aws s3control get-public-access-block --account-id <account-id>
aws s3api get-bucket-policy-status --bucket <bucket-name>
\`\`\`

All four account-level settings should be \`true\`. For the bucket, \`"IsPublic": true\` is the finding.

**Fix**, once you have confirmed no bucket is meant to be public: turn on all four Block Public Access settings for the account (console: S3, Block Public Access settings for this account), or in Terraform for each bucket. Sources: [s3control get-public-access-block](https://docs.aws.amazon.com/cli/latest/reference/s3control/get-public-access-block.html), [get-bucket-policy-status](https://docs.aws.amazon.com/cli/latest/reference/s3api/get-bucket-policy-status.html).

## 2. Can an EC2 instance still use IMDSv1?

With IMDSv1, a server-side request forgery (SSRF) bug in an application can fetch the instance role's temporary credentials. IMDSv2 requires a session token first.

\`\`\`
aws ec2 describe-instances --filters Name=metadata-options.http-tokens,Values=optional --query "Reservations[].Instances[].InstanceId" --output text
\`\`\`

Any instance ID printed still accepts IMDSv1.

**Fix**, after checking the instance makes no IMDSv1 calls (AWS's \`MetadataNoToken\` CloudWatch metric tracks them):

\`\`\`
aws ec2 modify-instance-metadata-options --instance-id <instance-id> --http-tokens required --http-endpoint enabled
\`\`\`

Sources: [describe-instances](https://docs.aws.amazon.com/cli/latest/reference/ec2/describe-instances.html), [Modify instance metadata options for existing instances](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/configuring-IMDS-existing-instances.html).

## 3. Is any RDS snapshot shared with every AWS account?

Teams share a manual snapshot to move data between environments and forget to undo it. AWS documents that if \`all\` is in the values of a snapshot's \`restore\` attribute, "the manual DB snapshot is public and can be copied or restored by all Amazon Web Services accounts".

\`\`\`
aws rds describe-db-snapshot-attributes --db-snapshot-identifier <snapshot-id>
\`\`\`

**Fix:**

\`\`\`
aws rds modify-db-snapshot-attribute --db-snapshot-identifier <snapshot-id> --attribute-name restore --values-to-remove all
\`\`\`

Accounts added to the attribute by ID keep their access, so review those too. Sources: [describe-db-snapshot-attributes](https://docs.aws.amazon.com/cli/latest/reference/rds/describe-db-snapshot-attributes.html), [modify-db-snapshot-attribute](https://docs.aws.amazon.com/cli/latest/reference/rds/modify-db-snapshot-attribute.html).

## 4. Is SSH, RDP or a database port open to the whole internet?

This command is adapted from an example in the AWS CLI reference. It lists security groups with a rule on port 22 and a rule open to \`0.0.0.0/0\`. AWS notes that a group matches when any combination of its rules matches the filters, so confirm each result by reading the group's rules:

\`\`\`
aws ec2 describe-security-groups --filters Name=ip-permission.from-port,Values=22 Name=ip-permission.to-port,Values=22 Name=ip-permission.cidr,Values='0.0.0.0/0' --query "SecurityGroups[*].[GroupId,GroupName]"
\`\`\`

Repeat with 3389 (RDP), 3306, 5432 and the other database ports you use. Repeat with \`Name=ip-permission.ipv6-cidr,Values='::/0'\` for IPv6. Port 443 on a load balancer may be intended; admin ports rarely are.

**Fix:**

\`\`\`
aws ec2 revoke-security-group-ingress --group-id <group-id> --protocol tcp --port 22 --cidr 0.0.0.0/0
\`\`\`

For admin access, AWS Systems Manager Session Manager needs no inbound port at all. Sources: [describe-security-groups](https://docs.aws.amazon.com/cli/latest/reference/ec2/describe-security-groups.html), [revoke-security-group-ingress](https://docs.aws.amazon.com/cli/latest/reference/ec2/revoke-security-group-ingress.html).

## 5. Would you have a record if someone did any of the above?

\`\`\`
aws cloudtrail describe-trails --query "trailList[].[Name,IsMultiRegionTrail,LogFileValidationEnabled,S3BucketName]" --output table
\`\`\`

You want at least one trail with \`IsMultiRegionTrail\` and \`LogFileValidationEnabled\` both \`True\`, writing to a bucket that passes check 1.

**Fix:** turn an existing trail into a multi-Region trail with log file validation:

\`\`\`
aws cloudtrail update-trail --name <trail-name> --is-multi-region-trail --enable-log-file-validation
\`\`\`

Run it from the trail's home Region. S3 object-level (data) events are not logged unless you add them, and they are billed separately, so add them first for the buckets that hold sensitive data. Sources: [describe-trails](https://docs.aws.amazon.com/cli/latest/reference/cloudtrail/describe-trails.html), [update-trail](https://docs.aws.amazon.com/cli/latest/reference/cloudtrail/update-trail.html).

## Which of the five comes first?

The one that connects to others. An instance that accepts IMDSv1, is reachable on port 22 from the internet and has a broad instance role is one path, not three findings. Fix the link that breaks the path cheapest, usually IMDSv2 or the open port. More in [attack paths vs. misconfigurations](/resources/blog/attack-path-4000-to-3).

## Do we need a tool for this at all?

For these five, not necessarily: the commands above work, and AWS Security Hub CSPM checks them as controls. Fixing all five without us is a good outcome. A tool earns its place when you have many accounts and Regions, more than one cloud, or want these findings joined to identity and data so you can see which ones chain.

## Where Onam fits

Onam's posture scanning connects through read-only cloud roles and checks these five, and the rest of its AWS rule definitions, on every scan, across accounts and Regions. A finding that sits on an attack path from an internet-facing resource to a data store or key is ranked above one that does not. The free plan covers this kind of API-based posture scanning.

:::faq Frequently asked questions
### How do I check if an S3 bucket is public with the AWS CLI?
Run \`aws s3api get-bucket-policy-status --bucket <name>\`. \`"IsPublic": true\` means the bucket policy makes it public. Also check the account-level setting with \`aws s3control get-public-access-block --account-id <id>\`.

### How do I find EC2 instances that still allow IMDSv1?
Run \`aws ec2 describe-instances --filters Name=metadata-options.http-tokens,Values=optional\` in each Region. Those instances accept IMDSv1; require IMDSv2 with \`modify-instance-metadata-options --http-tokens required\`.

### How do I tell if an RDS snapshot is public?
Run \`aws rds describe-db-snapshot-attributes --db-snapshot-identifier <id>\`. If the \`restore\` attribute's values include \`all\`, any AWS account can copy or restore it.

### Are these checks safe to run in production?
The check commands only read configuration. The fix commands change resources, so run them through your change process.
:::
`,
  },
  {
    slug: "ciem-vs-iam-security",
    title: "CIEM vs IAM: what is the difference, and which do I need?",
    seoTitle: "CIEM vs IAM: What's the Difference? (Side-by-Side Table)",
    category: "Identity",
    tags: ["identity","ciem","aws"],
    excerpt: "CIEM vs traditional IAM: IAM grants cloud access; CIEM shows what those grants add up to, which are unused and what to remove. Side-by-side table and FAQ.",
    author: "poonam-yadav",
    date: "July 3, 2026",
    updated: "November 27, 2026",
    readTime: "6 min",
    body: `
*Updated 27 November 2026: Onam's identity analysis now runs on more clouds; the Onam section reflects that.*

## CIEM vs IAM: the short answer

IAM is where cloud access is granted: users, roles, policies and sign-in. CIEM (cloud infrastructure entitlement management) sits on top of IAM and checks what those grants actually allow once every policy is combined, and how much of that access is ever used. You keep IAM. CIEM tells you what to remove from it.

## CIEM vs traditional IAM at a glance

| Aspect | Traditional IAM | CIEM |
| --- | --- | --- |
| Main job | Create identities and grant access | Find out what granted access adds up to, and trim it |
| Question it answers | Who is allowed to sign in, and with which role? | What can this identity really do, and what has it used? |
| Scope | Identities across the organisation, often beyond the cloud | Users, roles and service accounts inside cloud accounts, often across several clouds |
| Looks at | One policy or one identity at a time | Policies, trust relationships, boundaries and activity together |
| Typical output | An account, a role assignment, an access request approved | Unused permissions, shadow admins, cross-account paths, a smaller policy to apply |
| Who uses it | IT and identity teams | Cloud security and platform teams |
| Replaces the other? | No | No. Changes are applied back in IAM |

## What is the difference between CIEM and traditional IAM?

Vendors, us included, often use "IAM security" and "CIEM" as if they meant the same thing. In practice they answer different questions, and mature security programmes run both.

### IAM security checks whether an identity is configured safely

IAM security is about the **static shape** of your identity plane:

- Are there IAM users with console access and no MFA?
- Are access keys older than 90 days?
- Are there inline policies with \`Action: "*"\` and \`Resource: "*"\`?
- Are service accounts stored in plaintext anywhere in your repos?

It's a posture check against identity best practice. Every CSPM does some of this. Good ones do a lot of it.

### CIEM works out what an identity could do

CIEM starts where IAM security stops. It reconciles **who has which entitlements** and **what those entitlements evaluate to**, given every trust policy, permission boundary and SCP in the chain. Most importantly, it checks **what was used** over a recent activity window.

The output isn't "this user has AdministratorAccess." Every scanner will tell you that. The output looks more like this (illustrative examples):

- \`user@example.com\` has effective \`s3:PutObject\` on 412 buckets across 3 accounts, but has only ever written to 4 of them.
- \`ReadOnlyAudit\` in account \`123456789012\` (AWS's documentation placeholder) is assumable by 17 principals in 6 other accounts through a chain of two roles.
- The CI service account \`build-runner\` has never called most of the actions it was granted when it was created.

The third bullet is the urgent one. **Unused entitlements are usually where over-privilege hides.**

## Where the two overlap

- Detecting IAM users without MFA is IAM security.
- Detecting an IAM user without MFA whose permissions include \`iam:PassRole\` on an admin role is CIEM. IAM security tells you the user is unsafe. CIEM tells you what it will cost when the user is compromised.

## CIEM vs IAM: which do I need?

You need IAM in any case; every cloud account runs on its provider's IAM. The question is whether you also need CIEM. A simple way to decide:

- **One small account, a handful of people.** You can review policies by hand. IAM plus basic posture checks is often enough to start.
- **Many accounts, several clouds, or lots of machine identities.** Nobody can work out effective permissions by reading policies one at a time. This is where CIEM earns its place.
- **An access review or audit is coming.** CIEM gives reviewers usage evidence, so they are not approving access blind. See the [cloud access review checklist](/resources/blog/cloud-access-review-checklist).

The rule we use internally: if the finding can be answered by looking at one resource in isolation, it's IAM security. If it requires stitching together identity, trust and behaviour across accounts, it's CIEM.

IAM security keeps the door from being obviously open. CIEM makes sure that if it opens, the blast radius is bounded.

## How Onam handles it, and what it does not do

[Onam's CIEM engine](/platform/ciem) resolves effective permissions for users, roles and service accounts from the posture inventory. Where it applies:

:::dataflow ciem
:::

- **Shadow-admin detection** runs on AWS, Azure, Google Cloud and Kubernetes.
- **Unused-access analysis** (granted compared with used, over a 30-day window) runs on AWS and Google Cloud and needs cloud audit logs flowing into Onam; other clouds show granted access only.
- **Escalation paths** are followed on AWS (assume-role chains, up to 12 hops) and Google Cloud (service-account impersonation chains, up to 4 hops).
- **Access reviews** run on AWS with a usage-based risk score, and on Azure and Google Cloud from high or critical escalation findings, using granted access.

Onam is not an identity provider and does not run joiner, mover and leaver workflows or access requests. Those stay with your IAM and identity tools.

:::faq Frequently asked questions
### What is the difference between CIEM and IAM?

IAM is the cloud provider's own identity service: it is where roles, policies and permissions are defined and granted. CIEM sits on top of it and answers a question IAM does not: what can each identity do once role chaining, permission boundaries, SCPs and resource policies are all resolved, and how much of that has it ever used.

### What is the difference between CIEM and traditional IAM tooling?

Traditional IAM tooling manages the lifecycle of identities: joiners, movers, leavers, access requests. CIEM is about effective permissions in cloud accounts, across providers, and about which of those permissions put data within reach. The two are complementary, and neither one covers the other's job.

### Do I need CIEM if I have IAM?

If you run one small account, IAM and careful policy reviews may be enough for now. Once you have many accounts, more than one cloud, or many service accounts and roles, IAM alone will not tell you what each identity can really do or which permissions are unused. That is the gap CIEM fills.

### Is CIEM a replacement for IAM?

No. Every cloud account still runs on its provider's IAM. CIEM audits what IAM has granted, finds the entitlements nobody uses, and turns the gap between granted and used into least-privilege changes you can apply back in IAM.

### Is CIEM part of CSPM or CNAPP?

Often, yes. Many platforms include CIEM alongside posture management as part of a CNAPP. Basic identity posture checks, such as missing MFA, usually sit in CSPM; effective-permission and usage analysis is CIEM. More on [what CSPM is](/learn/cspm) and [what a CNAPP is](/learn/cnapp).
:::
`,
  },
  {
    slug: "attack-path-4000-to-3",
    title: "Which of our findings could actually get us breached? Attack paths vs. misconfigurations",
    category: "Attack Path",
    tags: ["attack-path","risk","aws","identity"],
    excerpt: "CSPM tools surface hundreds of misconfigurations. The ones behind breaches chain together; attack path analysis shows which chains are dangerous.",
    author: "anup-yadav",
    date: "June 24, 2026",
    updated: "November 27, 2026",
    readTime: "11 min",
    body: `
**Which of our hundreds of findings could actually get us breached?** The ones that chain. An attacker rarely needs one Critical finding; they need three or four ordinary ones in a row that lead from the internet to your data. Map the chains, then fix the one link that breaks the most of them. Below: a five-step AWS path, the read-only check that finds its weakest link, and how to pick the break point.

*Updated 27 November 2026: corrected the worked example (it now starts on an EC2 instance, which is what has an instance metadata service), added a copy-paste check, and brought the Onam section in line with current product facts.*

A busy cloud estate carries hundreds of open posture findings at any given time. Security teams triage by severity, work through the Critical queue, and ship patches. Three months later, the finding count is roughly the same. The board asks why the environment is still at risk.

Severity scores do not tell you which findings lead to breaches. They tell you how bad one misconfiguration is on its own. Attackers rarely exploit misconfigurations one at a time. They chain them.

> The finding that causes a breach is rarely the most severe finding on your list. It is the one that connects to five other findings in a path that reaches your most critical assets.

## What an attack path is

An attack path is a sequence of exploitation steps that an attacker could take to move from an initial foothold to a target resource. Each step in the path exploits a specific misconfiguration or vulnerability. No single step needs unusual skill. Each one follows from the one before.

A typical AWS attack path might look like this:

1. A web application on an internet-facing EC2 instance has an SSRF vulnerability. An attacker sends a crafted request that makes the server fetch a URL of the attacker's choosing.
2. The SSRF reaches the EC2 Instance Metadata Service, which still accepts IMDSv1 requests, and retrieves temporary credentials for the instance role.
3. The instance role has \`iam:PassRole\` permission on a deployment role used by the CI/CD pipeline, plus permission to create Lambda functions.
4. Using \`iam:PassRole\`, the attacker creates a new Lambda function and assigns the deployment role, giving them pipeline-level permissions.
5. The deployment role has \`s3:GetObject\` on the S3 bucket where customer PII exports are staged for the data warehouse ETL pipeline.

At step one, the attacker is an anonymous internet user. At step five, they are reading customer PII. None of the individual misconfigurations (IMDSv1 allowed, an overly permissive instance role, an unscoped PassRole) is rated Critical on its own. Together, they form a breach.

**Find the cheapest link yourself.** Step 2 is usually the one-line fix. List the instances that still accept IMDSv1, then require IMDSv2 on one after checking it makes no IMDSv1 calls (AWS's \`MetadataNoToken\` CloudWatch metric tracks them):

\`\`\`
aws ec2 describe-instances --filters Name=metadata-options.http-tokens,Values=optional --query "Reservations[].Instances[].InstanceId" --output text
aws ec2 modify-instance-metadata-options --instance-id <instance-id> --http-tokens required --http-endpoint enabled
\`\`\`

The first command is read-only; the second changes the instance. Sources: [describe-instances](https://docs.aws.amazon.com/cli/latest/reference/ec2/describe-instances.html) (the \`metadata-options.http-tokens\` filter) and [Modify instance metadata options for existing instances](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/configuring-IMDS-existing-instances.html), both accessed 27 November 2026.

![The attack path view in the Onam console (demo account)](/screenshots/screenshot-attack-path.png)

## How chained findings combine into higher risk

Some findings, in combination, produce a risk far larger than the sum of their individual severity scores.

A concrete example: suppose you have an EC2 instance that is internet-facing (a High finding) running a web application with a known CVE in its web framework (a Medium finding). Neither finding is marked Critical. But the CVE provides remote code execution, and the internet-facing exposure means the instance can be reached directly. The combination is Critical: a direct RCE entry point with no network controls in between.

Add one more element: suppose the instance profile grants \`ec2:DescribeInstances\` and \`ssm:SendCommand\` across the entire account. Now the attacker who exploited the CVE can run commands on every EC2 instance in the account. Three Medium or High findings add up to an account-wide compromise.

## Crown jewel path analysis

Not all attack paths matter equally. A path that reaches a development environment with synthetic test data is not the same as a path that reaches your production payment processor or customer data lake. Crown jewel path analysis focuses on the resources you care most about and on every path that leads to them.

In Onam, these are the resources a path can end at: data stores such as S3, RDS and DynamoDB, encryption keys, admin roles and similar high-value targets. Data classification labels from data security posture raise the impact of paths that reach sensitive stores. Those labels come from names, tags and schema by default, and from sampled contents where you have deployed Onam's DSPM scanner.

The result is a list of paths ranked by likelihood and impact, so the path to the customer data lake outranks the path to a test bucket.

## How Onam implements attack path analysis

Onam's attack path engine is built on one security graph. Every cloud resource is a node: instances, roles, buckets, functions, security groups, networks and load balancers. Relationships between resources are typed edges derived from posture, identity, network, data and threat-detection evidence: an identity that can assume a role, a federation from another cloud, a security group rule that lets one workload reach another, a key that encrypts a store. Because the graph spans clouds, a path can start in one cloud and end in another. Each finding on a path carries a FAIR-style loss estimate, used for ranking: it is an estimate per finding, not a price for the whole route.

:::dataflow attack-path
:::

What it does not cover yet: AI services do not appear on attack paths.

![A privilege escalation chain modelled as a graph of identities and permissions](/diagrams/feat-ciem-privesc-chain.svg)

## Naming each step with MITRE ATT&CK

Naming each step with its MITRE ATT&CK technique gives engineers and auditors a shared, published vocabulary. In the path above, stealing credentials from the metadata service is T1552.005 (Unsecured Credentials: Cloud Instance Metadata API), using \`iam:PassRole\` to gain the deployment role's rights is commonly mapped to T1548.005 (Temporary Elevated Cloud Access), and reading the bucket is T1530 (Data from Cloud Storage). So you can tell an engineering team: "This is a five-step path from an internet-facing instance to customer data. Here is the one change that breaks it at step two."

## What to fix first on an attack path: break the chain or harden the target

When you have an identified attack path, you have two remediation strategies. You can harden the target so it is harder to reach, or you can break the chain by removing a link the attacker needs.

Breaking the chain is almost always the right answer. Hardening the target (encryption, access logging, strict IAM policies on the database itself) is valuable, but it does not eliminate the path. If the chain is intact, a sufficiently motivated attacker will find a way to the end.

Finding the optimal break point means identifying the link that:

- Has the lowest remediation cost. A one-line IAM policy change beats a network re-architecture.
- Blocks the most paths at once. A single overly permissive role may appear in a dozen paths.
- Has no compensating control already in place.

> The best break point is usually the resource that appears in the most paths: one fix, many paths closed.

## Making the case to engineering

The practical challenge in attack path remediation is organisational more than technical. A Medium severity finding does not motivate an engineering team to drop their sprint work. An attack path that demonstrates a five-step route from the internet to production customer data does.

That is what attack path visualisations are for. Show an engineer an interactive graph where each node is a resource they recognise and each edge is a permission they can check in the AWS console, and the priority is obvious. You are showing them the exact sequence an attacker would follow instead of asking them to trust a risk score.

So attack path analysis works as a communication tool as much as a CSPM feature. It turns cloud misconfiguration into plain statements: here is how you get breached, and here is what to change.

:::faq Frequently asked questions
### What is an attack path in cloud security?
A sequence of steps an attacker could take from a foothold, such as an internet-facing service, to a valuable target such as a data store, where each step uses one misconfiguration, vulnerability or permission.

### What is a toxic combination?
Findings that are moderate on their own but serious together, for example an internet-facing instance, a remote code execution CVE on it, and an instance role that can run commands across the account.

### Should we fix the target or break the chain?
Break the chain, at the link that is cheapest to change and blocks the most paths. Hardening the target is still worth doing, but it leaves the path in place.
:::
`,
  },
  {
    slug: "fair-model-cloud-risk",
    title: "The FAIR model for cloud findings: ranking risk in money, per finding",
    category: "Risk",
    tags: ["risk","fair","attack-path","prioritisation"],
    excerpt: "Two findings, both CVSS 9.1: which first? How FAIR ranks cloud findings by estimated loss, and why Onam's figures are per-finding estimates for ranking, not predictions.",
    author: "anup-yadav",
    date: "June 17, 2026",
    updated: "November 27, 2026",
    readTime: "9 min",
    body: `
**Two findings are both CVSS 9.1. Which one do we fix first?** The one that could lose the business more money: CVSS scores the vulnerability, not your environment. FAIR adds how often a loss is likely and how big it would be, so the same CVE on a test server and on a payment API stop looking equal. Below: the model, a worked pair, and how Onam computes a per-finding estimate.

*Updated 27 November 2026: retitled from "putting a dollar value on your attack surface". Onam's figures are loss estimates per finding, for ranking: not a price for a whole route and not a prediction.*

Every cloud security tool produces a list of findings ranked by CVSS score. Critical findings go to the top of the queue; engineers fix them in order. The approach feels right. Surely the highest-severity vulnerability is the most urgent.

The problem is that CVSS measures the exploitability and impact of a vulnerability in isolation. It does not know whether your environment has compensating controls. It does not know whether the vulnerable resource is a developer's test server or your payment processing API. It does not know whether you process ten thousand transactions per day or ten million. Two organisations with identical CVSS scores can face risks that differ by three orders of magnitude.

FAIR (Factor Analysis of Information Risk) fills this gap. The Open Group publishes it as the O-RT (Risk Taxonomy) and O-RA (Risk Analysis) standards. FAIR does not replace CVSS. It uses severity as one input in a model that expresses risk as a range of loss in money, which is the unit your board already uses for every other decision.

## CVSS example: a developer server and a payment processor

Consider two findings, both rated CVSS 9.1 (Critical):

- An unauthenticated RCE vulnerability in a web framework running on a developer's personal EC2 instance used for feature testing. The instance has no production data and can only be reached from the corporate VPN.
- The same vulnerability in the same web framework running on the API servers that process payment authorisations for your e-commerce platform, directly accessible from the internet.

CVSS says these are equivalent. Any security engineer knows they are not. FAIR makes that difference numerically explicit. An illustrative pair (made-up inputs, for the arithmetic only):

| | Developer test server | Payment API |
| --- | --- | --- |
| CVSS | 9.1 | 9.1 |
| Reachable from the internet | No (VPN only) | Yes |
| Records at risk | 0 | 2 million card authorisations |
| Regulations in play | None | PCI DSS |
| Loss range, illustrative | Low thousands | Millions |
| Fix first? | Later | **Now** |

## FAIR fundamentals: frequency times magnitude

FAIR models risk as the product of two variables. Loss Event Frequency is how often a loss event will occur. Loss Magnitude is how much it will cost when it does.

Loss Event Frequency has two components:

- **Threat Event Frequency:** how often will a threat actor try to exploit this?
- **Vulnerability:** when a threat actor tries, what is the probability of success?

Loss Magnitude breaks down into primary and secondary losses:

- **Primary losses:** incident response costs, forensics, data recovery, business downtime.
- **Secondary losses:** regulatory fines, legal liability, reputation damage, customer churn.

In a full FAIR analysis each variable is expressed as a range, and simulation produces a distribution of annualised loss exposure rather than a single point estimate. That makes uncertainty explicit rather than hiding it behind a precise-looking score.

## How Onam applies a FAIR-style estimate

The traditional objection to FAIR is that it needs too many manual inputs to scale. Onam computes a FAIR-style estimate for each finding from data the platform already has, and shows the inputs next to the result.

**Loss event frequency from EPSS and exposure.** FIRST's Exploit Prediction Scoring System (EPSS) gives the probability that a CVE will be exploited in the next 30 days. Onam multiplies it by an exposure factor: a publicly reachable resource counts fully, an internal one at a fraction. Findings that sit on an attack path have their exposure raised, and more so when they appear on several paths.

**Loss magnitude from records, sensitivity and asset value.** Primary loss starts from the number of records at risk and a per-record cost for your industry, then is scaled by the data's sensitivity (restricted, confidential, internal or public) and by the value of the asset. A high-value asset such as an encryption key, an admin role or a data warehouse weighs far more than an ordinary resource. You can replace the default record count, per-record cost and sensitivity weights with your own figures, so the estimate reflects your business rather than an industry average.

![Risk quantification in the Onam console (demo account)](/screenshots/screenshot-risk.png)

## Regulatory exposure

Secondary losses from regulation are often larger than the incident itself. When a finding's region and data class bring a regulation into play, such as GDPR, HIPAA, PCI DSS, CCPA or SOX, Onam does two things. It applies a regulatory weight to the loss magnitude, taking the single highest applicable weight rather than stacking them, so one finding is not double-counted. And it estimates a separate regulatory fine range from each regulation's published penalty structure, using the record count and annual revenue you configure. GDPR, for example, allows fines of up to €20 million or 4% of worldwide annual turnover, whichever is higher (Regulation (EU) 2016/679, Article 83(5)).

## From a finding list to a ranked queue

Each finding gets a minimum, likely and maximum loss estimate (an estimate for ranking, not a price for a whole attack route and not a prediction), a risk tier, the regulations that apply and the MITRE ATT&CK techniques involved, with the calculation inputs shown alongside. Instead of forty Critical findings and eighty High findings sorted by CVSS, you get a list ordered by estimated loss.

> This reordering often surprises security teams. The highest-loss finding is not always the highest-CVSS finding. It can be a Medium-severity misconfiguration, such as an RDS instance missing encryption at rest or a bucket open to another account, on a resource that holds sensitive data and never reached the top of a severity-sorted queue.

## Making the business case to engineering management

Security teams have historically struggled to translate findings into language that resonates with engineering managers and financial stakeholders. "We have a Critical finding" does not answer the question an engineering manager is asking: "What is the cost of not fixing this right now compared to shipping the feature we have committed to?"

FAIR makes this conversation tractable. "This finding puts an estimated range of loss on a customer data store, most of it regulatory. The fix is a small IAM policy change." That is a conversation an engineering manager can act on.

FAIR does not aim at a precise dollar figure, and the uncertainty ranges in the model make that plain. The aim is a defensible estimate grounded in data. With it, prioritisation stops being an argument about severity scores and becomes a business decision with the stakes written down.

:::faq Frequently asked questions
### What is the FAIR model?
Factor Analysis of Information Risk: a model that expresses risk as loss event frequency times loss magnitude, each as a range. The Open Group publishes it as the O-RT (Risk Taxonomy) and O-RA (Risk Analysis) standards. It complements the largely qualitative ISO/IEC 27005.

### Does FAIR replace CVSS?
No. CVSS describes a vulnerability in isolation. FAIR uses severity and exploit likelihood as inputs, then adds exposure, data and business impact to rank findings in money.

### Are Onam's loss figures predictions?
No. They are loss estimates per finding, used to rank the queue. They are not a price for a whole attack route and not a forecast of what an incident would cost.
:::
`,
  },
  {
    slug: "kubernetes-rbac-pitfalls",
    title: "How does a ServiceAccount end up as cluster-admin? Kubernetes RBAC pitfalls with kubectl checks",
    category: "Containers",
    tags: ["kubernetes","containers","identity","ciem","attack-path"],
    excerpt: "Six Kubernetes RBAC patterns that grant cluster-admin by accident, each with a read-only kubectl and jq command to find it in your own cluster.",
    author: "poonam-yadav",
    date: "June 10, 2026",
    updated: "November 27, 2026",
    readTime: "4 min",
    body: `
**How does a default ServiceAccount end up as cluster-admin?** Usually through an ordinary-looking grant: a ClusterRoleBinding where a RoleBinding was meant, a binding to a \`system:\` group, a wildcard, the right to create pods, or a verb such as \`bind\` that grants more verbs. Each of the six patterns below comes with a read-only \`kubectl\` check you can run today.

*Updated 27 November 2026: added copy-paste audit commands for each pattern and current Onam coverage.*

Kubernetes RBAC looks simple: roles list verbs on resources, bindings attach roles to subjects. The trouble is that several grants are equivalent to cluster-admin once you follow what they allow, and each is easy to miss in a review that reads roles one at a time. The commands below need \`kubectl\` with read access to RBAC objects and [jq](https://jqlang.org/manual/). RBAC object fields are from the Kubernetes [RBAC documentation](https://kubernetes.io/docs/reference/access-authn-authz/rbac/) (accessed 27 November 2026).

## 1. A ClusterRoleBinding where a RoleBinding was meant

A ClusterRole can be bound in two ways. A RoleBinding grants its rules inside one namespace; a ClusterRoleBinding grants them in every namespace and on cluster-scoped resources. Teams often reuse a ClusterRole such as \`edit\` and bind it with a ClusterRoleBinding by habit, turning "can edit the payments namespace" into "can edit every namespace".

**Audit:** list every ClusterRoleBinding and ask, for each, whether the subject genuinely needs cluster-wide scope. Start with the ones that hand out \`cluster-admin\`:

\`\`\`
kubectl get clusterrolebindings -o json | jq -r '.items[] | select(.roleRef.name=="cluster-admin") | .metadata.name + " -> " + ([.subjects[]? | .kind + ":" + .name] | join(", "))'
\`\`\`

## 2. Bindings to broad groups

Subjects such as \`system:authenticated\` (every authenticated identity) or \`system:serviceaccounts\` (every service account) appear in bindings created for convenience during setup. Anything granted to them is granted to every workload and user in the cluster.

**Audit:** search bindings for group subjects that start with \`system:\` and justify each one. Built-in bindings (for example \`system:basic-user\` and \`system:discovery\`) will appear; anything else needs a reason:

\`\`\`
kubectl get rolebindings,clusterrolebindings -A -o json | jq -r '.items[] | select(any(.subjects[]?; .kind=="Group" and (.name | startswith("system:")))) | (.metadata.namespace // "cluster") + "/" + .metadata.name'
\`\`\`

## 3. Wildcards

\`verbs: ["*"]\` or \`resources: ["*"]\` in a custom role grants everything that exists today and everything a future CRD adds tomorrow. A wildcard on resources in the core API group includes secrets.

**Audit:** treat any wildcard outside the built-in \`cluster-admin\` role as a finding until proven necessary:

\`\`\`
kubectl get clusterroles,roles -A -o json | jq -r '.items[] | select(any(.rules[]?; ((.verbs // []) | index("*")) or ((.resources // []) | index("*")))) | (.metadata.namespace // "cluster") + "/" + .metadata.name'
\`\`\`

## 4. Pod creation rights that reach the node

A subject that can create pods in a namespace can run a pod that mounts the node's filesystem through a \`hostPath\` volume, runs privileged, or uses any service account in that namespace, and so inherits that service account's permissions. Unless Pod Security admission (or an equivalent policy) blocks privileged and host-path pods in that namespace, "create pods" is a path to the node and from there, often, to the cluster.

**Audit:** list who can create pods, deployments, jobs and other workload controllers, and confirm the namespace enforces the restricted or baseline Pod Security standard. Check one identity, then every namespace's enforcement label:

\`\`\`
kubectl auth can-i create pods -n payments --as=system:serviceaccount:payments:default
kubectl get namespaces -L pod-security.kubernetes.io/enforce
\`\`\`

An empty value in the \`ENFORCE\` column means no Pod Security level is enforced on that namespace. See [kubectl auth can-i](https://kubernetes.io/docs/reference/kubectl/generated/kubectl_auth/kubectl_auth_can-i/) and [Pod Security admission](https://kubernetes.io/docs/concepts/security/pod-security-admission/) (accessed 27 November 2026).

## 5. Verbs that grant more verbs

Some permissions exist to manage permissions. \`escalate\` lets a subject create roles with rules it does not hold; \`bind\` lets it bind roles it does not hold; \`impersonate\` lets it act as another user, group or service account. \`create\` on \`serviceaccounts/token\` mints tokens for other identities, and read access to \`secrets\` exposes whatever credentials the namespace stores.

**Audit:** search every role for \`escalate\`, \`bind\`, \`impersonate\`, \`serviceaccounts/token\` and \`secrets\`, and treat each as admin-adjacent. The first three verbs:

\`\`\`
kubectl get clusterroles,roles -A -o json | jq -r '.items[] | select(any(.rules[]?; (.verbs // []) | any(. == "escalate" or . == "bind" or . == "impersonate"))) | (.metadata.namespace // "cluster") + "/" + .metadata.name'
\`\`\`

## 6. Aggregated roles that grow on their own

ClusterRoles with an \`aggregationRule\` collect the rules of every ClusterRole carrying a matching label. The built-in \`admin\`, \`edit\` and \`view\` roles work this way, so installing an operator whose ClusterRoles carry those labels quietly widens what everyone bound to \`edit\` can do.

**Audit:** after installing an operator or CRD, diff the effective rules of \`admin\`, \`edit\` and \`view\` against what they held before:

\`\`\`
kubectl get clusterrole edit -o jsonpath='{.rules}' > edit-before.json
# install the operator, then:
kubectl get clusterrole edit -o jsonpath='{.rules}' > edit-after.json
diff edit-before.json edit-after.json
\`\`\`

## A habit that catches most of this

Review RBAC as effective access per subject rather than as a list of roles. For each service account and group, ask what it can do across the whole cluster once every binding is counted:

\`\`\`
kubectl auth can-i --list --as=system:serviceaccount:<namespace>:<serviceaccount>
\`\`\`

The six patterns above are the usual reasons the answer is "more than anyone intended".

## Where Onam fits

[Onam's container security](/platform/container-security) checks Kubernetes clusters against posture rules, including RBAC and Pod Security settings, alongside the cloud accounts the clusters run in. It has 1,023 Kubernetes rule definitions, and not every definition is a working check yet. Its shadow-admin detection covers the Kubernetes patterns above that grant more than they look: \`bind\` and \`escalate\`, \`impersonate\`, and pod creation with a privileged service account. Kubernetes posture needs Onam's read access inside the cluster, so it is on the paid plans rather than the free plan.

:::faq Frequently asked questions
### How do I find who has cluster-admin in Kubernetes?
List the ClusterRoleBindings whose \`roleRef\` is \`cluster-admin\` and print their subjects with \`kubectl get clusterrolebindings -o json\` and a jq filter, then check groups starting with \`system:\` separately.

### What can a ServiceAccount do in my cluster?
Run \`kubectl auth can-i --list --as=system:serviceaccount:<namespace>:<name>\`. It lists the actions that identity is allowed, after every binding is counted.

### Why is pod creation dangerous in Kubernetes RBAC?
A subject that can create pods can run one that mounts the node's filesystem, runs privileged or uses any service account in the namespace, unless Pod Security admission blocks it.
:::
`,
  },
  {
    slug: "epss-over-cvss",
    title: "EPSS over CVSS: which CVEs do we patch first?",
    category: "Vulnerability",
    tags: ["vulnerability","prioritisation","risk"],
    excerpt: "CVSS tells you how bad a vulnerability could be. EPSS tells you how likely it is to be exploited in the next 30 days. Guess which one predicts breaches.",
    author: "anup-yadav",
    date: "June 3, 2026",
    updated: "November 27, 2026",
    readTime: "4 min",
    body: `
**We have more critical CVEs than we can patch. Which ones first?** Anything on CISA's Known Exploited Vulnerabilities (KEV) list, then high EPSS, then the rest by CVSS, with internet exposure breaking ties. CVSS says how bad a flaw could be; EPSS forecasts whether attackers will use it; KEV records that they already have. You can pull both signals yourself with two commands, below.

*Updated 27 November 2026: added the commands to fetch EPSS and KEV data, and removed one Onam scoring claim we could not source.*

## What CVSS measures, and what it does not

CVSS, maintained by FIRST, describes the technical severity of a vulnerability: how it is reached, what it takes to exploit, and what an attacker gains. It is a good description of how bad a vulnerability could be. It is not a measure of how likely exploitation is, and FIRST's own guidance says the base score alone is not a measure of risk.

## What EPSS adds

The Exploit Prediction Scoring System, also published by FIRST, estimates the probability that a CVE will be exploited in the wild in the next 30 days. It is a number between 0 and 1, updated daily, built from observed exploitation activity and the characteristics of each CVE. Two CVEs with the same CVSS score can have very different EPSS scores, and that difference is what you prioritise on.

## What KEV adds

The CISA Known Exploited Vulnerabilities catalogue lists CVEs with evidence of exploitation in the wild. EPSS is a forecast; KEV is a record. A CVE on KEV is not a prediction any more.

## How to use the three together

- **On KEV:** fix first, regardless of CVSS. Exploitation is already happening.
- **High EPSS:** next. The forecast says attackers are likely to use it soon.
- **High CVSS, low EPSS, not on KEV:** schedule it, but it should not displace the two groups above.
- **Context last, but always:** a CVE on an internet-facing workload with a path to sensitive data matters more than the same CVE on an isolated test box. Exploitability and exposure together decide the order.

## Check it yourself

FIRST publishes EPSS scores through a free API. For Log4Shell (CVE-2021-44228) it returned an EPSS of 0.99999, at the 100th percentile, for 26 November 2026:

\`\`\`
curl -s "https://api.first.org/data/v1/epss?cve=CVE-2021-44228"
\`\`\`

CISA publishes the KEV catalogue as a JSON feed. This prints the KEV entry for a CVE, or nothing if it is not listed. Log4Shell's entry shows it was added on 10 December 2021:

\`\`\`
curl -s https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json | jq '.vulnerabilities[] | select(.cveID=="CVE-2021-44228")'
\`\`\`

Run the EPSS call for every critical in your queue (it accepts a comma-separated list of CVEs) and sort by the score. Sources: the FIRST EPSS API at api.first.org/data/v1/epss and the [CISA KEV catalogue](https://www.cisa.gov/known-exploited-vulnerabilities-catalog), both accessed 27 November 2026.

## The caveat

EPSS is a probability across the whole internet, not a statement about your environment. A low score does not make a vulnerability safe to ignore when it sits on your most exposed system, and a high score on an unreachable internal host is less urgent than it looks. Use it to order work, not to close tickets.

## How Onam uses it

The FAIR-style loss estimate Onam puts on each finding uses EPSS as its starting point for how often a loss event is expected, then adds exposure and the data at risk. The estimate is for ranking the queue, not a prediction. See [the FAIR model for cloud findings](/resources/blog/fair-model-cloud-risk) and [vulnerability management](/platform/vulnerability). Vulnerability scanning needs Onam's in-account scanner, so it is on the paid plans rather than the free plan.

:::faq Frequently asked questions
### What is the difference between EPSS and CVSS?
CVSS, maintained by FIRST, scores how severe a vulnerability is. EPSS, also from FIRST, estimates the probability it will be exploited in the next 30 days. Severity and likelihood are different questions.

### Should KEV vulnerabilities be patched first?
Yes. A CVE in CISA's Known Exploited Vulnerabilities catalogue has evidence of exploitation in the wild, so it outranks any forecast.

### Is a low EPSS score safe to ignore?
No. EPSS is a probability across the whole internet. A low-EPSS CVE on your most exposed system can still come first.
:::
`,
  },
  {
    slug: "why-cloud-iam-permissions-are-never-used",
    title: "Why cloud IAM permissions go unused, and why that matters",
    category: "Identity",
    tags: ["identity","ciem","aws"],
    excerpt: "Your IAM policies are accumulating unused permissions faster than your team can audit them. Here's what the data shows and how to close the gap.",
    author: "poonam-yadav",
    date: "May 28, 2026",
    updated: "November 27, 2026",
    readTime: "8 min",
    body: `
**Why do so many cloud IAM permissions never get used, and does it matter?** They are granted to make something work and almost never removed when the need ends. It matters because an attacker who takes over an identity inherits every permission it holds, used or not. The fix is to measure granted against used, and remove the gap carefully, starting with identities that can reach admin.

*Updated 27 November 2026: Onam's unused-access analysis now covers Google Cloud as well as AWS; one unsourced historical example was removed.*

We are not going to put a percentage on how many permissions go unused, because a figure without a published sample behind it is marketing. What is consistent is the mechanism. Permissions are granted to make something work and almost never removed when the thing stops needing them. That is less a failure of individual teams than a consequence of how cloud IAM works in practice.

![Illustrative IAM Security view, stylised, with demo data](/screenshots/screenshot-iam.png)

## How permissions accumulate

Cloud IAM permissions grow in three ways, none of them malicious.

**Copy-paste onboarding.** When a new service account or role is needed quickly, engineers copy an existing role and modify it. The source role has permissions that were useful once, for a temporary migration, a debugging session or a feature that was later removed. Those permissions carry forward into every derivative role.

**Managed policy breadth.** AWS managed policies like \`AmazonS3FullAccess\` and \`AmazonEC2FullAccess\` cover entire service surfaces. A Lambda function that only reads from one S3 bucket gets full S3 permissions because attaching a managed policy is three clicks and writing a custom policy is forty minutes. The easy route is also the one that breaks least privilege.

**Permission creep without cleanup.** Role permissions accumulate as features get added. Nobody removes permissions when features are deprecated. A role that started with five specific permissions in 2022 has thirty by 2026, and the engineers who added the original five have moved to other teams.

## Why unused permissions matter

An unused permission is a door that does not need to exist. From an attacker's perspective, the difference between a compromised Lambda execution role that can only read from one S3 bucket and one that has full S3 access is the difference between a minor incident and a data breach.

Consider the MITRE ATT&CK technique T1078.004 (Valid Cloud Accounts). When an attacker compromises a service account, whether through a misconfigured endpoint, a credential leaked in source code or a supply chain attack, they inherit exactly the permissions that account holds. If that account has permissions it never uses, the attacker has capabilities the account's legitimate owners never intended to grant.

Every permission that exists but is not needed is a pivot point that should not exist.

## How CIEM measures the gap

CIEM (Cloud Infrastructure Entitlement Management) addresses this by computing the least-privilege gap: the difference between what an identity is permitted to do and what it does. Here is how Onam does it today.

**1. Effective permission resolution.** Attached policies alone do not tell you what a principal can do. Group membership adds permissions. Explicit denies elsewhere remove them. Conditions decide whether a grant applies at all, and Service Control Policies (SCPs) at the organisation level can block what an identity policy allows. Onam copies group policies onto members, classifies every condition by whether an attacker could satisfy it, nets out explicit denies and checks SCP deny statements. Permission boundaries and resource-based policies add further layers that Onam does not yet fold into the result. [The docs](/docs/ciem/effective-permissions) list exactly what is and is not modelled.

![How Onam resolves effective permissions on AWS: statements, groups, conditions, denies and SCPs](/diagrams/ciem-effective-access.svg)

**2. Usage analysis from activity logs.** CloudTrail records the API calls made in your AWS account. Onam reads the CloudTrail events its threat detection collects and builds a map of which actions each identity called. A granted action that has not appeared in the activity window is counted as unused, and the high-risk ones are listed separately. These include \`iam:PassRole\`, \`iam:CreatePolicyVersion\`, \`s3:PutBucketPolicy\` and \`kms:ScheduleKeyDeletion\`. The activity window is 30 days. Unused-access analysis runs on AWS and Google Cloud and needs cloud audit logs flowing into Onam; other clouds show granted access only.

You can see a first version of this gap on AWS without any tool: IAM's service last accessed data lists the services a role is allowed to use and when it last tried. Two read-only calls:

\`\`\`
aws iam generate-service-last-accessed-details --arn arn:aws:iam::<account-id>:role/<role-name>
aws iam get-service-last-accessed-details --job-id <job-id-from-the-first-command>
\`\`\`

AWS notes the data counts all access attempts, including denied ones, and considers identity-based permissions policies only ([generate-service-last-accessed-details](https://docs.aws.amazon.com/cli/latest/reference/iam/generate-service-last-accessed-details.html), accessed 27 November 2026).

**3. A concrete change to review.** The unused list, especially the high-risk unused actions, tells engineers exactly what to remove, and the used list is the starting point for a replacement policy. That is a change someone can review, rather than a vague "reduce permissions" ticket.

## Where the gap is usually widest

Some identity types accumulate unused permissions faster than others:

- **Service accounts and workload roles** (Lambda, ECS, EC2 instance profiles). Created for one feature, forgotten when the team moves on, and rarely reviewed because no human logs in as them.
- **Cross-account roles.** Set up for a partner, a migration or a tool, then left in place long after the reason has gone.
- **Human users.** Permissions follow people through team changes; few are removed when they move.
- **Federated identities.** Broad SSO roles are convenient and hard to scope per person.

## What to do about it

Do not aim for zero unused permissions straight away. That would mean rewriting every IAM policy in your account at once, which is not workable and will break things. Instead:

**Start with the highest-risk identities.** Shadow admins come first. These are identities that can reach admin-level access without holding an admin role. A service account that can assume a role that can assume another role with \`iam:*\` permissions is a three-hop privilege escalation path. CIEM surfaces these chains; fix them first.

**Enforce for new identities.** The easiest permission to remediate is one that was never granted. Add a review gate to your IAM policy creation process that requires justification for any permission a similar role has not needed. This does not fix existing debt, but it stops new debt from accumulating.

**Automate the analysis and keep removal manual.** Let tooling compute the gap continuously, but do not remove permissions automatically. Have a person check each change for operational correctness first. What looks unused over a few weeks may be used on a quarterly or annual cycle.

> The cost of a false-positive access removal is a production incident. Measure automatically, remove carefully.

You will not fix over-provisioning in a sprint. It is a long-running hygiene practice, and good tooling lets you see and measure the progress.

:::faq Frequently asked questions
### What is an unused cloud permission?
A permission an identity is granted but has not called during a recent activity window, measured from cloud audit logs such as CloudTrail.

### Should unused permissions be removed automatically?
No. Measure automatically and remove carefully. Something unused for a few weeks may run quarterly or annually, and a wrong removal is a production incident.

### Which clouds does Onam measure unused access on?
AWS and Google Cloud, over a 30-day window, with cloud audit logs flowing into Onam. Other clouds show granted access only.
:::
`,
  },
  {
    slug: "mitre-attack-cloud-mapping",
    title: "Which MITRE ATT&CK techniques are open in our AWS account today?",
    category: "Threat Detection",
    tags: ["threat-detection","mitre","aws"],
    excerpt: "Four ATT&CK cloud techniques, the misconfiguration each one needs, and a read-only AWS CLI command that tells you whether it is open in your account.",
    author: "poonam-yadav",
    date: "May 20, 2026",
    updated: "November 27, 2026",
    readTime: "4 min",
    body: `
**Which MITRE ATT&CK techniques are open in our AWS account today?** Look at preconditions, not at the matrix. Most cloud techniques need a misconfiguration to work: a credential that can be stolen from instance metadata, a trail that does not cover every Region, a bucket a policy makes public, a role nobody has trimmed. Check those preconditions and you know which techniques an attacker with basic access could use against you this week. Below: four techniques, the precondition each needs, and a read-only AWS CLI command that tells you whether it is met.

*Rewritten 27 November 2026. The earlier version described ATT&CK in general and claimed every Onam posture rule carries ATT&CK tags, which our product facts do not yet support, so that claim is gone. AWS commands are from the AWS CLI reference, read on 27 November 2026. Technique names are from MITRE ATT&CK at attack.mitre.org.*

## Four techniques, four checks

| Technique | Precondition that makes it easy | Read-only check | Open if |
| --- | --- | --- | --- |
| T1552.005 Unsecured Credentials: Cloud Instance Metadata API | EC2 instances still accept IMDSv1, so an SSRF bug can fetch role credentials | \`aws ec2 describe-instances --filters Name=metadata-options.http-tokens,Values=optional --query "Reservations[].Instances[].InstanceId" --output text\` | Any instance ID is printed |
| T1562.008 Impair Defenses: Disable or Modify Cloud Logs | No multi-Region trail, or no log file validation | \`aws cloudtrail describe-trails --query "trailList[].[Name,IsMultiRegionTrail,LogFileValidationEnabled]" --output table\` | No trail shows \`True\` for both |
| T1530 Data from Cloud Storage | A bucket policy makes a bucket public | \`aws s3api get-bucket-policy-status --bucket <bucket-name>\` | \`"IsPublic": true\` |
| T1078.004 Valid Accounts: Cloud Accounts | Identities hold far more than they use, so a stolen key buys a lot | \`aws iam generate-service-last-accessed-details --arn <role-arn>\`, then \`aws iam get-service-last-accessed-details --job-id <job-id>\` | Services granted but never used |

Sources: [describe-instances](https://docs.aws.amazon.com/cli/latest/reference/ec2/describe-instances.html), [describe-trails](https://docs.aws.amazon.com/cli/latest/reference/cloudtrail/describe-trails.html), [get-bucket-policy-status](https://docs.aws.amazon.com/cli/latest/reference/s3api/get-bucket-policy-status.html), [generate-service-last-accessed-details](https://docs.aws.amazon.com/cli/latest/reference/iam/generate-service-last-accessed-details.html). EC2 and CloudTrail checks are per Region; add \`--region\` and repeat.

## Why preconditions, not the matrix

The ATT&CK cloud matrices (IaaS, SaaS, Office Suite and Identity Provider) list what attackers do, organised by tactic: initial access, privilege escalation, defense evasion, collection and so on. Read as a list, it is overwhelming. Read as "what does each technique need from my environment?", it becomes a short to-do list, because a handful of settings are the precondition for many techniques at once.

Two more mappings worth knowing for privilege escalation:

- **T1548.005 Temporary Elevated Cloud Access.** MITRE notes that in AWS, users with the \`PassRole\` permission can let a service they create assume a given role. Preconditions: identities with \`iam:PassRole\` on roles more privileged than themselves, and trust policies any principal in the account can satisfy.
- **Cross-account trust without an external ID**, which lets a third party's compromise become yours.

## Which to close first

Close the preconditions that need the least prior access:

1. **Credential theft and valid accounts** (T1552.005, T1078.004): an outsider can use these from the internet.
2. **Log tampering** (T1562.008): close it before an incident, because afterwards the evidence is gone.
3. **Privilege escalation** (T1548.005): these need a foothold, but turn a small one into admin.
4. **Collection** (T1530): the last step, often blocked by fixing the first three.

A finding that is a precondition for an early technique, on a resource reachable from the internet, outranks a higher-severity finding that needs an attacker who is already admin.

## Where Onam fits

Onam's posture scanning checks these preconditions, with the rest of its AWS rule definitions, on every scan across accounts and Regions, through read-only cloud roles. Findings that chain from an internet-facing resource to data or keys sit on attack paths and are ranked above ones that do not. On the threat-detection side, Onam's CDR correlates the events these techniques leave in CloudTrail; see [what GuardDuty would miss](/resources/blog/cdr-behavioral-threat-detection).

:::faq Frequently asked questions
### What is MITRE ATT&CK for cloud?
The part of MITRE's ATT&CK knowledge base that covers cloud platforms, organised as tactics (the attacker's goal) and techniques (how they reach it), built from publicly reported adversary behaviour.

### How do I map ATT&CK techniques to my cloud configuration?
For each technique, ask what it needs from your environment, such as IMDSv1 for T1552.005 or a public bucket policy for T1530, and check that precondition directly with a read-only command.

### Which ATT&CK techniques should a cloud team close first?
Those an outsider can use without prior access: stealing credentials from instance metadata and using valid cloud accounts. Then log tampering, privilege escalation and collection.
:::
`,
  },
  {
    slug: "agentless-cloud-security-architecture",
    title: "How we check thousands of rules without agents: the architecture behind Onam",
    category: "Engineering",
    tags: ["architecture","cspm","agentless","aws"],
    excerpt: "Agentless cloud security architecture: how Onam scans 7 clouds with read-only posture roles and agentless workload scanning that runs in your account.",
    author: "anup-yadav",
    date: "May 6, 2026",
    updated: "November 27, 2026",
    readTime: "10 min",
    body: `
**How can a security tool check thousands of rules across dozens of cloud services without an agent on our workloads?** By reading configuration from each cloud's control-plane APIs through a read-only role. Posture scanning needs nothing more. Finding vulnerable packages inside a VM is different: Onam's agentless workload scanning reads volume snapshots inside your account, so it deploys scanning resources there. This post shows both, with the exact API calls, and where agentless stops.

*Updated 27 November 2026: the data-classification section now describes DSPM content scanning (opt-in since 26 November), and the free plan's scope is stated. "Agentless" means different things in different products, so we are specific below. The clouds are AWS, Azure, Google Cloud, OCI, Alibaba Cloud, IBM Cloud and Kubernetes.*

## How agentless scanning reads cloud control plane APIs

Everything in a cloud environment has a configuration state. The cloud provider's control plane stores and serves it. That is the management layer that sits above your workloads. AWS, Azure, GCP, and the other clouds expose this configuration state through read-only APIs.

An S3 bucket's public access settings, encryption configuration, and lifecycle policy are all returned by \`GetBucketAcl\`, \`GetBucketEncryption\`, and \`GetBucketLifecycleConfiguration\`. A security group's inbound rules are returned by \`DescribeSecurityGroups\`. An IAM user's MFA status is returned by \`GetLoginProfile\` and \`ListMFADevices\`.

Nearly every security configuration that matters can be read from these control plane APIs. That is the foundation of agentless CSPM: Onam's posture scanning connects with a read-only IAM role, service principal or service account, with no agent on your workloads.

![Onam's agentless architecture: read-only API access to each cloud control plane](/diagrams/arch-overview.svg)

## How the discovery phase works

Before we can check rules, we need to know what resources exist. The discovery phase enumerates every resource across all configured cloud accounts.

For AWS, this means calling the List/Describe APIs for each service category in each region across every account: \`DescribeInstances\` for EC2, \`ListBuckets\` for S3, \`DescribeDBInstances\` for RDS, \`ListFunctions\` for Lambda, and so on across dozens of service categories. For an account with a couple of thousand resources across five regions, this generates a few hundred API calls.

Discovery output is normalised into a unified resource schema. This is a standard representation that captures the resource type, region, account, ARN, and all configuration attributes relevant to security evaluation. This normalised schema is what the rule evaluation engine operates against.

![The scan pipeline: discovery, normalisation, rule evaluation, and correlation](/diagrams/arch-scan-pipeline.svg)

## How rule evaluation works

Each rule in Onam's library is a declarative check against one or more attributes in the normalised resource schema. One cloud-agnostic engine evaluates every rule against every matching resource, and each check returns PASS, FAIL or ERROR.

A rule like "S3 buckets must have server-side encryption enabled" evaluates the \`encryption.rules[0].apply_server_side_encryption_by_default.sse_algorithm\` attribute in the normalised S3 bucket schema. If the attribute is present and set to AES256 or aws:kms, the rule passes. If it is absent or set to NONE, it fails.

Rules are written in YAML, a readable format that non-engineers can review. Each rule specifies:

- The resource type it applies to.
- The condition expression that determines PASS or FAIL.
- The severity (Critical, High, Medium, Low), the rationale and references, and compliance framework mappings.
- Written remediation guidance.

This YAML-first approach means adding a new rule for a new cloud service does not require changes to the core evaluation engine. It needs only a new YAML file with the right schema.

## Network exposure needs cross-resource correlation

Simple single-resource checks (is this bucket encrypted, is MFA enabled for this user) can be evaluated from the resource's own configuration alone. Effective network exposure is different. Working out whether a resource can be reached from the internet means correlating several resources.

Determining whether an EC2 instance is internet-accessible requires knowing: is it in a public subnet? Does its subnet's route table have a route to an internet gateway? Do the NACLs on that subnet allow inbound traffic on the relevant port? Does the security group allow inbound traffic from 0.0.0.0/0? Is there a load balancer in front of it?

This is why network security analysis runs as a separate phase after discovery, with access to the full normalised resource graph. The graph allows us to traverse VPC, subnet, route table, and internet gateway relationships and compute effective exposure instead of checking each resource configuration on its own.

## Where agentless has limits

Agentless works for everything that lives in the cloud control plane. It does not work for everything, and it is worth being precise about the boundaries.

**OS-level vulnerability scanning** requires enumerating installed packages and kernel versions. Cloud APIs do not expose that information. Onam's agentless workload scanning handles this by reading snapshots of instance volumes inside your own account, which means it deploys scanning resources there with the permissions they need.

**Runtime workload behaviour** needs a sensor on the host: which processes are running, which network connections are open, which system calls a container makes. Onam does not offer runtime enforcement. Rule evaluation covers the configuration surface and cloud audit logs cover control-plane activity. Live runtime behaviour is a different layer.

**Data contents** are not read through the control plane. By default, Onam's data classification uses metadata signals: naming patterns, tags, schema metadata and resource configuration, which will not detect sensitive data in an unexpectedly named bucket.

*Update, 26 November 2026: Onam's DSPM can now also read data contents, but only where you adopt it: if you deploy Onam's DSPM scanner in your own cloud account or the on-premises collector, it reads samples of files and rows and classifies what they contain. Content scanning is opt-in per tenant; without that scanner, classification works from metadata and Onam does not read data contents.*

## Why agentless matters for security teams

The operational argument for agentless is usually framed around deployment complexity: no agents to install, no software versions to manage, no compatibility issues with operating systems. That is true, but there is a stronger argument.

Agents expand your attack surface. An agent running on every instance in your fleet is a piece of software with elevated privileges that needs to be patched, monitored and secured, and if it has a vulnerability, every host it runs on is exposed.

Agentless does not mean footprint-free, and it is worth being exact. Posture scanning connects through read-only cloud roles; agentless workload scanning runs inside your account. The workload scanner's resources live in your account, with the permissions the onboarding template grants, and you can read every one of them before you run it. The free plan uses the read-only API part only: it deploys no agent or scanner, which is why vulnerability scanning, Kubernetes posture and data-content classification are on the paid plans.

For organisations in regulated sectors such as healthcare, financial services and government, that precision matters. The question is what a tool adds to your system boundary, and the answer should be a list you can review.

:::faq Frequently asked questions
### What does agentless cloud security mean?
Reading configuration and activity from the cloud provider's APIs instead of installing software on each workload. Posture checks need only a read-only role; scanning inside VMs for vulnerable packages needs snapshot-based scanning in your account or an agent.

### Does Onam install anything in my cloud account?
Posture scanning connects through read-only cloud roles. Agentless workload scanning deploys scanning resources inside your account, with permissions you can review in the onboarding template before running it. The free plan deploys no agent or scanner.

### Can agentless scanning see runtime behaviour?
No. Processes, network connections and system calls need a sensor on the host. Onam covers configuration, audit-log activity and snapshot-based workload scanning, and does not offer runtime enforcement.
:::
`,
  },
];

export const BLOG_POSTS: BlogPost[] = POSTS.map((p) => ({
  ...p,
  body: p.body ? `${p.body}\n${freePlanCta(p.slug)}` : p.body,
}));

export const BLOG_CATEGORIES = Array.from(new Set(BLOG_POSTS.map((p) => p.category)));

export function getPost(slug: string) {
  return BLOG_POSTS.find((p) => p.slug === slug);
}

/** Related posts by topic: same category first, then shared tags, then newest. Never the post itself. */
export function relatedPosts(post: BlogPost, n = 3): BlogPost[] {
  const tags = new Set(post.tags ?? []);
  const score = (p: BlogPost) =>
    (p.category === post.category ? 3 : 0) + (p.tags ?? []).filter((t) => tags.has(t)).length * 2;
  return BLOG_POSTS.filter((p) => p.slug !== post.slug)
    .map((p) => ({ p, s: score(p), t: new Date(p.updated ?? p.date).getTime() }))
    .sort((a, b) => b.s - a.s || b.t - a.t)
    .slice(0, n)
    .map((x) => x.p);
}
