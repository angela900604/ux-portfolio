// Project scope and results are distinct: scope counts are not business-growth metrics.
export type CaseMetric={label:string;value:string;description:string};
export type CaseMedia={src:string;alt:string};
export type CaseEditorial={accent:string;overview:string;metrics:readonly CaseMetric[];media:readonly CaseMedia[]};
const img=(src:string,alt:string):CaseMedia=>({src,alt});
const m=(label:string,value:string,description:string):CaseMetric=>({label,value,description});
export const CASE_EDITORIAL:Record<string,CaseEditorial>={
 "e-invoice-app":{
  accent:"#a5dfc2",overview:"Shipped for 20M+ users across five user segments, including seniors, foreign residents and people with low vision.",
  metrics:[m("Scale","20M+","Taiwan public-service app users"),m("Outcome","24% → 18%","Missed top-tier prize redemptions; client-reported, one month after launch"),m("Testing","12","Moderated prototype usability sessions")],
  media:[img("/case-studies/e-invoice/case-assets/homepage-hub.png","Redesigned homepage and scan entry"),img("/case-studies/e-invoice/case-assets/solution-final-02.png","Invoice detail and paper receipt view"),img("/case-studies/e-invoice/case-assets/settings-homepage-display.png","Customizable homepage settings")]
 },
 "ai-marketplace":{
  accent:"#eca48e",overview:"Sole designer on MINA, an AI-native marketplace for parents. Listing funnel, trust-first surfaces and a shared design system.",
  metrics:[m("Outcome","+30%","Completed listings after the listing-flow redesign; PostHog cohort comparison"),m("System","50+","Components supporting three major product flows"),m("Ownership","1","Sole designer, working with a PM and five engineers")],
  media:[img("/case-studies/mina/mina-create-flow-workaround.png","Earlier listing workflow"),img("/case-studies/mina/mina-create-flow-one-photo-multi.png","Redesigned one-photo multi-listing workflow")]
 },
 "phyphyya":{
  accent:"#b8cbe4",overview:"An independent pet-lifestyle brand built around my Holland lop: original character IP, illustration, product design and retail.",
  metrics:[m("Identity","1","Original mascot and adaptable brand system"),m("Channels","3","Etsy, Instagram and in-person markets"),m("Ownership","End to end","Brand, product, shop and customer experience")],
  media:[img("/case-studies/phyphyya/gallery-14.png","HaphyLiving product collection and brand applications")]
 },
 "government-backend":{
  accent:"#75dbe5",overview:"A role-based admin platform for the Ministry of Finance's invoice lottery operations, designed around departmental permissions and self-service reporting.",
  metrics:[m("Scale","600+","Government staff supported"),m("Reporting","CSV export","Weekly and monthly dashboards with filters"),m("System","Role-based","Permission controls and version management")],
  media:[img("/case-studies/government-backend/iteration-reporting-after-1.png","Redesigned reporting dashboard and query controls")]
 },
 "baskin-robbins":{
  accent:"#ff91d0",overview:"End-to-end UX/UI for Taiwan's first 31 Club membership app, aligned with Japan HQ and adapted for Taiwan's spend-based loyalty model.",
  metrics:[m("Design cycle","3 months","Design, alignment and build-ready UI"),m("Collaboration","2 markets","Japan HQ and Taiwan stakeholders"),m("Delivery","First app","Taiwan membership experience and MVP")],
  media:[img("/case-studies/baskin-robbins/final-screen-20.png","31 Club home screen"),img("/case-studies/baskin-robbins/final-screen-10.png","31 Club branded launch screen"),img("/case-studies/baskin-robbins/final-screen-03.png","31 Club membership interface")]
 },
 "momi-animal-health":{
  accent:"#edc18b",overview:"Marketing design and e-commerce support for a niche rabbit-care brand across digital, retail and event touchpoints.",
  metrics:[m("Outcome","+75%","E-commerce sales growth over the full tenure"),m("Timeline","8 months","February–September 2021"),m("Scope","4","Storefront, retail, social and buyer touchpoints")],
  media:[img("/case-studies/momi-animal-health/home-cover.png","MOMI Animal Health promotional design collection")]
 },
 "admission-hub":{
  accent:"#a9d0ee",overview:"Study-abroad brand in Toronto: Canada-life storytelling, SEO content, email campaigns and funnel analytics.",
  metrics:[m("Audience","+61%","Instagram followers in three months"),m("Traffic","+18%","Website traffic via SEO"),m("Cadence","5/week","Social posts built around cultural and service content")],
  media:[img("/case-media/admission-social.webp","Dragon Boat Festival social creative, cropped to the artwork"),img("/case-studies/admission-hub/wordpress-blog-life-in-canada-50-facts.png","Canada-life WordPress article")]
 },
 "atlas-nova":{
  accent:"#b5b6ff",overview:"UI for AI-assisted document generation on an enterprise macOS platform, from whiteboard sketches to high-fidelity screens.",
  metrics:[m("Scope","1 feature","AI document generation workflow"),m("Discovery","4","Whiteboard sketches in the case study"),m("Delivery","4","High-fidelity mockups covering key states")],
  media:[img("/case-studies/atlas-nova/3.png","AtlasNova dashboard with templates and workspace navigation")]
 },
 "ea-community-concept":{
  accent:"#ffb378",overview:"A 24-hour EA-sponsored concept sprint exploring how gamers find communities and events around shared interests beyond games.",
  metrics:[m("Timeline","24 hours","Industry hackathon"),m("Team","4","Two engineers, one data scientist and one UX designer"),m("Ownership","Sole UX","Research synthesis, persona and task-flow design")],
  media:[img("/case-media/ea-community.webp","Community discovery — original concept with refreshed illustrative content")]
 }
};
