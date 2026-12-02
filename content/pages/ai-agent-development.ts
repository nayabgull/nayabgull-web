import { CALL_CTA } from "../home.ts";

import type { PageContent } from "./types.ts";

/**
 * /ai-automation-agency/ai-agent-development (service page under the AI automation hub).
 * Primary keyword: "ai agent development services". Keywords approved by Nayab on 2026-11-16.
 * Copy: content/briefs/ai-agent-development-copy.md (approved). Brief: content/briefs/ai-agent-development.md.
 * Refresh (approved by Nayab 2026-12-02): "we" voice, no hero eyebrow, the agent flow and the
 * process merged into one five-step section, "Why choose" with an animated chat, a case-study slot
 * and a closing CtaCard instead of the closing form.
 * "Comparing an AI agent agency with a solo developer?" reads "... with other options?" (the
 * brand-voice rule never says "solo").
 *
 * TODO(nayab): PRICING. No price is shown on purpose. Decide the starting price after the
 * competitor pricing analysis, then add a `prices` block (it also adds the Offer to the Service
 * JSON-LD) and the amount to APPROVED_PRICES in the page tests.
 * TODO(nayab): CASE STUDY. No AI agent case study is approved yet (see the "proof" section).
 */
export const aiAgentDevelopment: PageContent = {
  path: "/ai-automation-agency/ai-agent-development",
  name: "AI agent development",
  parent: { name: "AI automation agency", path: "/ai-automation-agency" },
  updated: "2026-12-02",
  voice: "we",
  tones: true,
  meta: {
    title: "AI Agent Development Services for Business | Nayab Gull",
    description:
      "Custom AI agents for your business. Automate lead replies, customer support, follow-ups and booking with AI agent development services. Get a free demo.",
  },

  // Both forms on this page ask for a custom demo, with "AI agent" preselected.
  request: { type: "demo", service: "ai-agent" },

  hero: {
    headline: { before: "", highlight: "AI Agent Development Services", after: "" },
    lede: "Every slow reply can cost you a customer. We build custom AI agents that answer on chat, phone and text, qualify the lead and put the booking straight into your calendar.",
    body: [
      "Our AI agent development services fit your services, your rules and the tools you already use. You stay in control, and we handle the planning, the build, the tests and the setup.",
    ],
    callout: "Have a business task you want to automate?",
    proof: [],
    primaryCta: { label: "Get a free demo", href: "#hero-quote" },
    secondaryCta: CALL_CTA,
    form: {
      heading: "Get a free demo",
      text: "Tell us the job you want an agent to do. We reply within one business day.",
    },
  },

  blocks: [
    {
      kind: "explainer",
      id: "what-it-is",
      eyebrow: "The basics",
      heading: "What Is AI Agent Development?",
      paragraphs: [
        "AI agent development is the process of building software that can understand a goal, make choices and perform tasks.",
        "A basic chatbot answers questions. An AI agent can do more. It can read a request, find the right information and take action through connected tools.",
        "For example, a customer visits your website and asks to book a call. The agent can ask for contact details, check your calendar and book an open time. It can then save the details in your CRM and send a confirmation message.",
      ],
      diagramLabel:
        "How an AI agent works: a customer request goes to an AI model, the model uses your tools, and the agent takes action.",
      diagram: [
        { label: "Request", caption: "A customer asks to book a call", icon: "chat" },
        { label: "AI model", caption: "OpenAI GPT or Claude reads it", icon: "chip" },
        { label: "Tools", caption: "Calendar, CRM and APIs", icon: "plug" },
        { label: "Action", caption: "Call booked, CRM updated", icon: "check" },
      ],
      notes: [
        {
          text: "The main technology behind these systems is often a large language model (LLM). Models such as OpenAI GPT and Claude can understand instructions and write natural responses.",
          icon: "chip",
        },
        {
          text: "We connect these models with business data, APIs and approved tools. This allows an agent to complete tasks instead of only talking to customers.",
          icon: "plug",
        },
        {
          text: "You may also hear the term agentic AI. It describes AI that can take action to reach a goal. An agentic AI development company and an AI agent development company often offer similar services.",
          icon: "spark",
        },
      ],
      callout:
        "The real value comes from the workflow. A useful agent needs clear rules, the right tools and limits on what it can do.",
    },
    {
      kind: "compare",
      id: "compare",
      eyebrow: "Compare",
      heading: "AI agent vs chatbot vs automation: what is the difference?",
      intro:
        "People mix up these three terms a lot. Here is the short version, so you buy the right thing.",
      rowLabel: "Question",
      columns: ["AI agent", "Chatbot", "Automation"],
      rows: [
        {
          label: "What it does",
          cells: [
            "It works toward a goal and takes actions in your tools.",
            "A chatbot answers questions in a chat window.",
            "An automation runs the same fixed steps every time.",
          ],
        },
        {
          label: "How it decides",
          cells: [
            "The agent reasons with a language model, inside rules you set.",
            "It follows a script or picks from stored answers.",
            "Fixed if-this-then-that rules make every choice.",
          ],
        },
        {
          label: "Messy input",
          cells: [
            "Typos, long stories and mixed requests are fine.",
            "Simple questions work, and the rest stall.",
            "It breaks when the data does not match the format.",
          ],
        },
        {
          label: "Tools it touches",
          cells: [
            "Your CRM, calendar, inbox and phone line are all in reach.",
            "It mostly stays inside the chat.",
            "It links any apps you connect with n8n, Make or Zapier.",
          ],
        },
        {
          label: "Best for",
          cells: [
            "Lead intake, support and follow-up that need judgment.",
            "A short FAQ on your website.",
            "Moving data from one app to another.",
          ],
        },
        {
          label: "Main risk",
          cells: [
            "It can be wrong, so it needs guardrails and testing.",
            "People get annoyed when it cannot help.",
            "It fails quietly when an app changes.",
          ],
        },
      ],
      note: [
        "Most good systems mix all three. A plain automation moves the data, and the agent handles the parts that need judgment. Our ",
        { text: "AI automation agency page", href: "/ai-automation-agency" },
        " covers the wider picture.",
      ],
    },
    {
      kind: "features",
      id: "custom-agents",
      eyebrow: "Custom agents",
      heading: "Custom AI Agents for Business",
      intro:
        "Every business has different needs. A ready-made chatbot may answer common questions, but it may not know your prices, service areas or sales process.",
      layout: "cards",
      paragraphs: [
        "Custom AI agent development solves this problem. We build agents around the tasks you want to automate.",
      ],
      example: {
        label: "Example",
        paragraphs: [
          "For example, a home service company may need an agent to handle new booking requests. A software agency may need an agent to qualify leads and arrange sales calls.",
          "Both systems use AI, but their goals and workflows are different.",
        ],
      },
      listIntro: "Our custom AI agent development process can include:",
      items: [
        {
          title: "Business rules",
          text: "The agent follows your prices, services, hours and company policies.",
          icon: "rules",
        },
        {
          title: "AI model setup",
          text: "We select a suitable model for the task and budget.",
          icon: "chip",
        },
        {
          title: "Tool connections",
          text: "The agent connects to your CRM, website, calendar and other apps.",
          icon: "plug",
        },
        {
          title: "Task automation",
          text: "It can complete approved actions through connected tools.",
          icon: "flow",
        },
        {
          title: "Human control",
          text: "Complex requests go to a person when needed.",
          icon: "person",
        },
        {
          title: "Testing",
          text: "We test real customer requests and unusual cases before launch.",
          icon: "test",
        },
      ],
      outro:
        "The goal is simple. We build an agent that solves a real business problem and fits your current workflow.",
    },
    {
      kind: "use-cases",
      id: "use-cases",
      eyebrow: "Use cases",
      heading: "What Can AI Agents for Business Do?",
      intro:
        "AI agents for business can help with sales, customer support and daily operations. They work best when a task follows clear steps and happens often. Here are five ways businesses can use them.",
      items: [
        {
          title: "Lead qualification",
          business: "insurance agency",
          problem:
            "A customer fills out your website form at 9 PM. Your sales team has closed for the day, but the lead still needs a reply.",
          agent:
            "An AI lead qualification agent can respond within seconds. It can ask questions, collect contact details and learn what service the customer needs.",
          result: "This helps businesses manage new inquiries without checking every form by hand.",
          more: [
            "For example, an insurance agency may ask customers about their coverage needs, location and preferred contact time. The agent can collect these details and check if the inquiry fits the agency's service area.",
            "It can then save the lead in the CRM and send a summary to the sales team.",
          ],
        },
        {
          title: "Customer support",
          business: "cleaning company",
          problem:
            "Customers often ask the same questions. They may want an order update, a new appointment or details about a company policy.",
          agent:
            "An AI customer support agent can answer these questions using your approved business information.",
          result: "This gives customers faster replies and lets your team focus on harder cases.",
          more: [
            "For example, a cleaning company may receive messages about booking times and service changes. The agent can check the booking record and explain the available options.",
            "It can also help customers move an appointment when the system allows it.",
            "Some requests need human attention. Refund disputes and serious complaints should go to a support person.",
          ],
        },
        {
          title: "Sales follow-up",
          business: "web design agency",
          problem:
            "A customer receives a quote but does not reply. Your sales team gets busy, and the lead may be forgotten.",
          agent: "An AI agent can send a follow-up based on your rules.",
          result:
            "It can answer basic service questions and offer a time for a call. It can also save the response in your CRM.",
          more: [
            "For example, a web design agency sends a proposal to a business owner. If the customer does not reply, the agent can send a polite message after two days.",
            "The agent must respect customer choices. If someone says no or asks to stop messages, it should end the follow-up.",
          ],
        },
        {
          title: "AI receptionist and voice agent",
          business: "plumbing company",
          problem:
            "Missed calls can mean lost business. This is a common problem for teams that work outside the office.",
          agent:
            "An AI receptionist can answer calls, ask why the person is calling and collect their details.",
          result:
            "After the call, the agent can send a short summary to the business owner and save the caller's details in the CRM.",
          more: [
            "For example, a plumbing company may receive calls while its team is at a job site. A voice agent can ask about the problem, collect the property location and arrange a callback.",
            "It can also answer questions about working hours and service areas.",
          ],
        },
        {
          title: "Internal workflows",
          business: "marketing agency",
          problem:
            "Many businesses move data between emails, spreadsheets, CRMs and project tools. This takes time and can lead to mistakes.",
          agent:
            "AI agents can also work behind the scenes. They do not always need to talk to customers.",
          result:
            "A person can review important changes before they take effect. This keeps the process under control and reduces manual data entry.",
          more: [
            "For example, a marketing agency receives a signed client agreement by email. An internal AI agent can read the approved details, prepare a new project record and create a task list.",
            "It can then send a message to the assigned team.",
          ],
        },
      ],
    },
    {
      kind: "cards",
      id: "industries",
      eyebrow: "Industries",
      heading: "AI agents for business in three industries",
      intro:
        "The five steps stay the same, but the job changes with the trade. Here is how one agent would work in three of them.",
      columns: 3,
      items: [
        {
          title: "Roofing, HVAC and contractors",
          text: "A storm hits at night, and ten homeowners write in. The agent asks each one for an address and photos. It flags the active leaks and books inspections for the morning.",
          link: {
            label: "Roofing and HVAC website design",
            href: "/industries/roofing-hvac-website-design",
          },
        },
        {
          title: "Law firms",
          text: "A person describes a car accident on your site on a Sunday. The agent collects the date, the state and the other party, then books a consult. It never gives legal advice, and it says so.",
        },
        {
          title: "Real estate",
          text: "A buyer asks about a listing while you are at a showing. The agent answers from the listing sheet, asks about budget and timing, and offers tour times. Serious buyers reach your phone right away.",
        },
      ],
    },
    {
      kind: "features",
      id: "integrations",
      eyebrow: "Integrations",
      heading: "AI Agent Integration Services",
      intro: "An AI agent becomes more useful when it connects with the tools you already use.",
      layout: "cards",
      paragraphs: [
        "Without integrations, an agent can only talk. Your team still has to update records and finish tasks by hand.",
        "Our AI agent integration services fix that. We connect the agent to your apps with APIs, webhooks and ready connectors.",
      ],
      listIntro: "Common integration options include:",
      items: [
        {
          title: "CRM systems",
          text: [
            "Connect with HubSpot, ",
            { text: "GoHighLevel", href: "/gohighlevel-agency" },
            " and other CRMs to save leads and update records.",
          ],
          icon: "crm",
        },
        {
          title: "Websites",
          text: "Add AI chat to your website and connect it to your business workflows.",
          icon: "globe",
        },
        { title: "WhatsApp", text: "Reply to customer messages on WhatsApp.", icon: "chat" },
        {
          title: "Voice",
          text: "Connect a voice agent to your phone line to answer calls.",
          icon: "phone",
        },
        {
          title: "Email",
          text: "Read approved inquiries and prepare customer replies.",
          icon: "mail",
        },
        { title: "Calendars", text: "Check open slots and book appointments.", icon: "calendar" },
        {
          title: "APIs and databases",
          text: "Pull data from one app and send it to another.",
          icon: "database",
        },
      ],
      example: {
        label: "Example",
        afterList: true,
        paragraphs: [
          "For example, a roofing company can connect its website form, CRM, calendar and phone line.",
          "A homeowner fills out the form. The agent asks a few questions, books an inspection and updates the CRM. Then it texts the owner.",
        ],
      },
      outro: "We only add the tools your workflow needs.",
    },
    {
      kind: "features",
      id: "hire",
      eyebrow: "Hire",
      heading: "Hire a Dedicated AI Agent Developer",
      intro: "If you want to hire an AI agent developer, start with the task you want to automate.",
      layout: "checklist",
      paragraphs: [
        "Some businesses need a simple website support agent. Others need a system that connects voice calls, CRM records, APIs and internal tools.",
        "We help you plan the right solution and define the development scope.",
      ],
      listIntro: "Our AI agent developers can build:",
      items: [
        { text: "Custom AI agent development." },
        { text: "AI chat and voice agent development." },
        { text: "LLM-powered business assistants." },
        { text: "CRM and API integrations." },
        { text: "Multi-step workflow automation." },
        { text: "Business knowledge base integration." },
        { text: "AI agent testing and improvements." },
      ],
      outro:
        "You do not need to choose a model or technical framework before starting. Tell us what you want to achieve, and we will plan the technical solution with you.",
    },
    {
      kind: "chat-demo",
      id: "why",
      eyebrow: "Why choose us",
      heading: "Why Choose Our AI Agent Development Services?",
      intro:
        "Good AI agent services start with the task, not the tech. We look at your work first, then pick the tools.",
      items: [
        {
          title: "Business-first planning",
          text: "First, we study how you work now and find the tasks worth automating.",
          icon: "target",
        },
        {
          title: "Custom development",
          text: "Your services, customer needs and business rules shape every build.",
          icon: "code",
        },
        {
          title: "Useful integrations",
          text: "We connect the apps your team already uses.",
          icon: "plug",
        },
        {
          title: "Human control",
          text: "Approval steps and handoff rules protect sensitive tasks.",
          icon: "shield",
        },
        {
          title: "Testing and support",
          text: "We test common requests, odd cases and errors. After launch, the agent keeps getting better.",
          icon: "wrench",
        },
      ],
      demo: {
        channel: "Website chat",
        caption:
          "An example chat: the agent asks two questions, saves the lead in your CRM and books the visit.",
        messages: [
          { from: "customer", text: "Hi, can someone look at a roof leak this week?" },
          { from: "agent", text: "Yes, we can help. Which part of town is the house in?" },
          { from: "customer", text: "On the north side." },
          { from: "agent", text: "Thanks. Is water coming in right now, or only when it rains?" },
          { from: "customer", text: "Only when it rains." },
        ],
        events: [
          { icon: "crm", text: "Lead saved in your CRM" },
          { icon: "calendar", text: "Inspection booked on your calendar" },
        ],
      },
      outro:
        "Comparing an AI agent agency with other options? Look past the sales pitch. Ask about the workflow, the integration plan, testing and support.",
    },
    {
      kind: "lit-steps",
      id: "process",
      eyebrow: "Process",
      heading: "Our AI Agent Development Process, Step by Step",
      intro:
        "Every agent we build follows the same five steps, from the first idea to a working system.",
      steps: [
        {
          title: "Discovery and planning",
          text: "We learn your business and pick one task to automate. Then we list the tools, the data and the webhooks and APIs that will start the agent.",
          icon: "target",
        },
        {
          title: "Agent design",
          text: "Next, we write the agent's instructions and its knowledge base, a set of your own documents and answers. Memory lets it recall earlier chats.",
          icon: "rules",
        },
        {
          title: "Build and integration",
          text: "The agent connects to your CRM, calendar and website through APIs. With tool calling, it acts only through the tools on its list.",
          icon: "plug",
        },
        {
          title: "Testing and review",
          text: "Testing covers normal requests, missing details and odd questions. We also set the human handoff, so hard cases go to a person.",
          icon: "test",
        },
        {
          title: "Launch and support",
          text: "After your approval, the agent goes live and logs every action. We monitor real chats and improve it as your needs change.",
          icon: "wrench",
        },
      ],
      outro: "One job, five steps, and a person within reach at every one.",
    },
    {
      kind: "features",
      id: "proof",
      eyebrow: "Proof",
      heading: "Why hire an AI agent developer who builds the whole system?",
      layout: "cards",
      paragraphs: [
        "Most agents fail at the edges, where the AI meets your website, your CRM and your phone. Our agency is led by Nayab Gull, a full-stack developer, so we build those edges too. Over five years, we have delivered 400+ projects for clients in the US, the UK and beyond.",
        "You do not need a large AI agent development company for one focused agent. You need builders who know your tools and answer your messages. Think of us as a small AI agent agency without the layers.",
      ],
      // The case-study slot below stays empty until a real, approved AI agent result exists. Until
      // then the section ends with the free-demo line only.
      example: {
        label: "Free demo",
        paragraphs: [
          "We have no approved AI agent case study to show yet, and we will not invent one. Ask for a free demo, and judge the agent on your own use case.",
        ],
      },
      outro: [
        "Our AI agent services cover the plan, the build, the tests and the care after launch. You can read ",
        { text: "more about us and how we work", href: "/about" },
        " before you book.",
      ],
    },
    // TODO(case-studies): CaseStudyGrid filtered to AI agent projects (ProofSlot).
    { kind: "slot", id: "case-studies", source: "case-studies", category: "ai-agents" },
  ],

  faq: {
    eyebrow: "FAQ",
    heading: "Frequently Asked Questions",
    items: [
      {
        question: "What are AI agent development services?",
        answer:
          "AI agent development services cover the planning, building and integration of AI software that can perform business tasks using connected tools and data.",
      },
      {
        question: "How much does custom AI agent development cost?",
        answer:
          "The cost depends on the features, AI model, integrations and workflow. A simple support agent needs less work than a system connected to several business apps. We can estimate the scope after reviewing your requirements.",
      },
      {
        question: "Can AI agents work with my existing CRM?",
        answer:
          "Yes. An AI agent can connect with supported CRMs through APIs, webhooks or available connectors. It can save leads, update records and add conversation summaries based on its permissions.",
      },
      {
        question: "Can an AI agent help a small business?",
        answer:
          "Yes. An AI agent for small business can answer customer questions, qualify leads, book appointments and manage follow-ups. You can start with one task and add more features later.",
      },
      {
        question: "What is the difference between an AI agent and a chatbot?",
        answer:
          "A chatbot mainly answers questions. An AI agent can also use connected tools to find information and complete tasks, such as booking a call or updating a CRM record.",
      },
      {
        question: "How long does AI agent development take?",
        answer:
          "The timeline depends on the features, integrations and testing needs. A simple agent may take less time than a system with several workflows and connected apps. We provide a timeline after reviewing the project.",
      },
      {
        question: "Can AI agents replace human employees?",
        answer:
          "AI agents can handle repetitive tasks, but they should not replace human judgment in sensitive cases. We can add rules that send complex requests to your team.",
      },
      {
        question: "Do you provide AI agent integration and support?",
        answer:
          "Yes. We connect agents with supported business tools and provide setup, testing and ongoing technical support based on the project scope.",
      },
    ],
  },

  ctaCard: {
    heading: "Start with one task your team repeats every day.",
    text: "Show us the job, and we'll build you a free demo agent.",
    button: { label: "Get a free demo", href: "#hero-quote" },
    link: { label: "Or contact us", href: "/contact" },
  },

  service: {
    name: "AI agent development for small businesses",
    serviceType: "AI agent development services",
    description:
      "Custom AI agents for US small businesses: lead qualification, customer support, sales follow-up, phone answering and internal workflows, connected to your CRM and tools.",
  },
};

/**
 * TODO(nayab): confirm these two answers. Until then they are NOT rendered and NOT in the FAQPage
 * JSON-LD (schema must match visible content). When confirmed, move them into `faq.items` above
 * (after "Can AI agents replace human employees?", as in the approved copy) and remove the drafts.
 */
export const PENDING_FAQ = [
  {
    question: "Who owns the agent and the data?",
    draft:
      "You do. The accounts, prompts, workflows and data stay in your name. We build in your accounts where we can, and we hand over full access at launch.",
  },
  {
    question: "Do you work in US time zones?",
    draft:
      "Yes. We work with US clients and keep set overlap hours for calls and updates. Urgent issues get a reply the same business day.",
  },
] as const;
