// Content for /careers — the AGS consultant talent network for data & AI people (engineers, architects, analysts, AI engineers).
// The form posts the same field names as always, so the Google Sheet and Apps Script never need to change.
export const CAREERS_PATH = '/careers';
export const CAREERS_ACCENT = '#00a884';
export const LINKEDIN_URL = 'https://www.linkedin.com/company/aureusglobalsystemsllp/';
/** Google Apps Script web-app URL that appends talent-network sign-ups to a private Google Sheet. */
export const TALENT_SHEET_URL = process.env.NEXT_PUBLIC_TALENT_SHEET_URL ||
  'https://script.google.com/macros/s/AKfycbyocYwKYQYar2EMSJ-cEk3M2cxJDsleoo4b4DnUH-laUNGNKEXOf3T_Zr6QfNRUs5F9hg/exec';

/** Level → Sheet "Level" column. */
export const LEVELS = [
  { value: 'Junior', hint: '0–2 years' },
  { value: 'Mid-level', hint: '2–5 years' },
  { value: 'Senior', hint: '5–8 years' },
  { value: 'Lead', hint: '8–12 years' },
  { value: 'Principal / Architect', hint: '12+ years' },
];

/** The four roles we mainly staff. Multi-select → Sheet "Specialism" column. */
export const MAIN_ROLES = [
  { value: 'Data Engineer', hint: 'Pipelines, lakehouses, warehouses' },
  { value: 'Data Architect', hint: 'Platform design, governance, migrations' },
  { value: 'Data Analyst', hint: 'SQL, dashboards, insights' },
  { value: 'AI Engineer', hint: 'LLMs, RAG, agents, ML in production' },
];
export const MORE_ROLES = ['Analytics Engineer', 'BI Developer', 'ML Engineer / MLOps', 'Data Scientist', 'Data Platform / DevOps', 'Data Governance & Quality'];

/** Platforms → Sheet "Cloud" column. A role + platforms + level makes the profile, e.g. "Senior Data Engineer · AWS, Fabric". */
export const PLATFORMS = ['AWS', 'Azure', 'GCP', 'Microsoft Fabric', 'Databricks', 'Snowflake', 'On-premises'];

/**
 * Skills → Sheet "Skills" column. A group is shown only when one of its `for` roles or platforms is picked,
 * so each person sees a short, relevant list. Groups without `for` are always shown.
 */
export const SKILL_GROUPS: { group: string; for?: string[]; items: string[] }[] = [
  { group: 'Most in demand', items: ['SQL', 'Python', 'PySpark', 'Data modelling', 'dbt', 'Airflow', 'Kafka', 'Power BI', 'LLMs / RAG', 'Vector databases', 'AI agents / MCP', 'Git'] },
  { group: 'Data engineering', for: ['Data Engineer', 'Data Architect', 'Analytics Engineer', 'Data Platform / DevOps'],
    items: ['Spark SQL', 'Scala', 'CDC', 'Delta Lake', 'Apache Iceberg', 'Data quality testing', 'Dagster', 'Flink'] },
  { group: 'Analytics & BI', for: ['Data Analyst', 'Analytics Engineer', 'BI Developer', 'Data Scientist'],
    items: ['DAX', 'Tableau', 'Looker', 'Excel', 'Statistics', 'A/B testing', 'Semantic modelling'] },
  { group: 'AI & ML', for: ['AI Engineer', 'ML Engineer / MLOps', 'Data Scientist'],
    items: ['LangChain / LangGraph', 'LLM evals', 'Prompt engineering', 'MLflow', 'scikit-learn', 'PyTorch', 'Model deployment'] },
  { group: 'Architecture & platform', for: ['Data Architect', 'Data Platform / DevOps', 'Data Governance & Quality'],
    items: ['Terraform', 'CI/CD', 'Docker', 'Kubernetes', 'Data governance', 'Security & IAM', 'Cost optimisation', 'Platform migrations'] },
  { group: 'AWS', for: ['AWS'], items: ['Glue', 'S3', 'EMR', 'Redshift', 'Athena', 'Kinesis', 'Lambda', 'Step Functions', 'SageMaker', 'Bedrock'] },
  { group: 'Azure', for: ['Azure'], items: ['Data Factory', 'ADLS Gen2', 'Synapse', 'Event Hubs', 'Azure Functions', 'Azure OpenAI', 'Purview'] },
  { group: 'GCP', for: ['GCP'], items: ['BigQuery', 'Dataflow', 'Dataproc', 'Cloud Composer', 'Pub/Sub', 'Vertex AI'] },
  { group: 'Microsoft Fabric', for: ['Microsoft Fabric'], items: ['Fabric Lakehouse', 'Fabric Data Factory', 'Fabric Warehouse', 'OneLake', 'Real-Time Intelligence', 'Fabric notebooks'] },
  { group: 'Databricks', for: ['Databricks'], items: ['Unity Catalog', 'Lakeflow / DLT', 'Databricks Workflows', 'Databricks SQL', 'Mosaic AI'] },
  { group: 'Snowflake', for: ['Snowflake'], items: ['Snowpipe', 'Streams & Tasks', 'Snowpark', 'Cortex AI'] },
  { group: 'On-premises', for: ['On-premises'], items: ['SQL Server', 'Oracle', 'Hadoop / Hive', 'SSIS', 'Informatica', 'Teradata'] },
];
export const ALL_LISTED_SKILLS = SKILL_GROUPS.flatMap((g) => g.items);

export const AVAILABILITY = ['Immediately', 'Within 2 weeks', 'Within 30 days', 'Within 60 days', 'Later / just exploring'];
export const COMMITMENT = ['Full-time contract (≈40 h/week)', 'Part-time contract', 'Freelance / short project', 'Any of these'];
export const STATUS = ['Independent / freelance', 'Employed, serving notice', 'Employed full-time', 'Between roles'];

export const CAREERS_STEPS = [
  { n: '01', title: 'Join the network', body: 'Tell us your role, level, platforms, rate and availability. It takes about two minutes and no CV formatting is needed.' },
  { n: '02', title: 'We match', body: 'When a client project fits, we contact you with the role, scope, duration and rate. We share your profile with a client only after you agree.' },
  { n: '03', title: 'Meet the client', body: 'If the client is interested, you have a technical conversation with their team. We help you prepare and handle the commercial side.' },
  { n: '04', title: 'Work remotely', body: 'If selected, you sign an independent consulting agreement with AGS and invoice us monthly. We stay your point of contact.' },
];

/** The four roles, as shown in "Who we look for". */
export const CAREERS_ROLES = [
  { title: 'Data Engineer', body: 'Builds and runs pipelines, lakehouses and warehouses.', examples: 'AWS, Azure, GCP, Fabric, Databricks or Snowflake' },
  { title: 'Data Architect', body: 'Designs data platforms: migrations, governance, security and cost.', examples: 'Cloud and lakehouse platforms, end to end' },
  { title: 'Data Analyst', body: 'Turns data into answers with SQL, dashboards and semantic models.', examples: 'Power BI, Tableau, Looker, Fabric' },
  { title: 'AI Engineer', body: 'Puts LLMs, RAG, agents and ML models into production on company data.', examples: 'Bedrock, Azure OpenAI, Vertex AI, open models' },
];

export const CAREERS_LEVELS = [
  { title: 'Junior', body: 'Builds well-scoped tasks with guidance from a senior on the team.' },
  { title: 'Mid-level', body: 'Delivers features on their own: pipelines, models or dashboards.' },
  { title: 'Senior', body: 'Owns work end to end: design, performance, quality and documentation.' },
  { title: 'Lead', body: 'Leads a small team inside the client, reviews designs and sets standards.' },
  { title: 'Principal / Architect', body: 'Designs the platform and guides the client on strategy and trade-offs.' },
];

export const CAREERS_FAQS = [
  {
    q: 'Is this a job opening?',
    a: 'No. This is our talent network. Joining it is not a job application and not an offer of work. When a client project matches your level, skills and availability, we contact you about that specific role.',
  },
  {
    q: 'Which roles and platforms do you staff?',
    a: 'Mainly Data Engineers, Data Architects, Data Analysts and AI Engineers, from Junior to Principal, on AWS, Azure, GCP, Microsoft Fabric, Databricks and Snowflake. You do not need every platform: most projects want real depth in one or two.',
  },
  {
    q: 'Are the roles remote?',
    a: 'We focus on remote engagements. Some clients ask for a few hours of overlap with US, UK or European working hours. We tell you about any such requirement before you agree to anything.',
  },
  {
    q: 'Is this employment or a contract?',
    a: 'Engagements are independent consulting contracts, not employment. If you are selected, you sign a written agreement with Aureus Global Systems LLP, invoice monthly and are responsible for your own taxes. The duration depends on the client project.',
  },
  {
    q: 'How are rates decided?',
    a: 'You tell us your expected rate when you join. For each project, we agree the rate with you in writing before we share your profile with the client.',
  },
  {
    q: 'Do you charge candidates anything?',
    a: 'No. AGS never charges any fee to join the network, to be shortlisted or to be placed. If anyone asks you for money in our name, do not pay; please report it to us through our contact page.',
  },
  {
    q: 'Can I join while I am employed?',
    a: 'Yes, you can join at any time. Before we put you forward for a project, you confirm that you are available and that the work does not conflict with your current employment or contracts.',
  },
  {
    q: 'What happens to my details?',
    a: 'We use them only to match you with projects, keep them in access-restricted systems, and share them with a client only after you agree for that role. You can ask to see, correct or delete them at any time through our contact page. We delete inactive profiles after 24 months.',
  },
];
