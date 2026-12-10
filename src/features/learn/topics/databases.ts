import type { Topic } from "../types";

export const databases: Topic = {
  slug: "databases",
  title: "Databases",
  icon: "◇",
  summary:
    "Where every app remembers things. Learn how data is stored, searched and kept safe, and why this skill is behind almost everything you use.",
  whatIs: [
    "A database is an organised collection of data that software can store, search and update quickly and safely. Think of everything an app remembers: your profile, your orders, your messages, the balance in a mobile money account. All of it sits in a database.",
    "A database system, such as PostgreSQL or MySQL, does the hard jobs: finding one record among millions in a blink, stopping two people from changing the same record at once, and keeping data safe if the power goes out. Developers talk to it using a language called SQL.",
  ],
  analogy:
    "A spreadsheet is like a paper notebook: fine for one person with a small list. A database is like a well-run archive office. It handles many people at the same time, enforces rules (every order must belong to a real customer), and stays fast as it grows.",
  terms: [
    { term: "Table", meaning: "A grid of data about one kind of thing, such as customers or orders." },
    { term: "Row", meaning: "One record in a table, like a single customer." },
    { term: "Query", meaning: "A question you ask the database, such as 'show all orders from last week'." },
    { term: "SQL", meaning: "The standard language for asking questions of, and changing, relational databases." },
    { term: "Primary key", meaning: "A unique ID for each row, so every record can be found and linked precisely." },
    { term: "Index", meaning: "Like the index of a book: it lets the database find things without reading everything." },
    { term: "Transaction", meaning: "A group of changes that either all succeed or all fail, like moving money out of one account and into another." },
    { term: "Relational and NoSQL", meaning: "Relational databases store linked tables. NoSQL databases use other shapes, such as documents, and trade some strictness for flexibility." },
  ],
  history: [
    { year: "1960s", title: "The first databases", text: "Large organisations began storing data on computers using systems such as IBM's IMS, which kept records in rigid, tree-like structures that were hard to change." },
    { year: "1970", title: "The relational idea", text: "Edgar F. Codd, a researcher at IBM, published a paper proposing that data should be stored in simple tables that can be linked and queried by their content. This idea shaped almost every database that followed." },
    { year: "1970s", title: "SQL and the first products", text: "IBM's System R project created the query language that became SQL. In 1979, Oracle released one of the first commercial SQL databases." },
    { year: "1986", title: "SQL becomes a standard", text: "SQL was standardised in 1986, so developers could learn one language and use it across many systems." },
    { year: "1986 to 1996", title: "PostgreSQL and MySQL", text: "The POSTGRES project began at UC Berkeley in 1986 under Michael Stonebraker and later became PostgreSQL. MySQL was first released in 1995. Both are free and open source, and both power huge parts of the web." },
    { year: "2000s", title: "The NoSQL wave", text: "Google, Amazon and others needed to handle web-scale data. Their Bigtable (2006) and Dynamo (2007) designs inspired a family of 'NoSQL' databases, and MongoDB arrived in 2009." },
    { year: "2010s", title: "Databases in the cloud", text: "Instead of running your own machine, you can now rent a managed database from a cloud provider, often with a free starter plan. That is what makes building a real product possible without owning a server." },
    { year: "Today", title: "Databases that understand meaning", text: "Newer 'vector' databases store the numbers AI models produce, so apps can search by meaning rather than exact words. Classic SQL knowledge still comes first." },
  ],
  build: [
    { title: "Shop inventory and sales", text: "Track stock, prices and sales, and see what is selling and what is running out." },
    { title: "School and clinic records", text: "Store students, grades, patients and appointments in a way that is organised and private." },
    { title: "Money ledgers", text: "Record every transaction correctly and keep an audit trail, the heart of any payment system." },
    { title: "Social and community platforms", text: "Profiles, posts, messages and follows. Like the platform you are on now." },
    { title: "Online shops", text: "Product catalogues, carts, orders and customers." },
    { title: "Booking systems", text: "Appointments and reservations that never double-book the same slot." },
    { title: "Dashboards and reports", text: "Turn stored data into charts and answers for managers and decision makers." },
    { title: "Maps and location apps", text: "Store places and distances so apps can find the nearest clinic, market or driver." },
  ],
  careers: [
    { title: "Database administrator", does: "Keeps databases fast, safe and backed up, and solves problems when they appear.", skills: ["SQL", "Backups", "Security", "Performance tuning"] },
    { title: "Backend developer", does: "Builds the server side of apps, where almost everything involves a database.", skills: ["SQL", "APIs", "Node.js or Python"] },
    { title: "Data engineer", does: "Builds the pipelines that move data from many sources into databases and warehouses.", skills: ["SQL", "Python", "Cloud", "Pipelines"] },
    { title: "Data analyst", does: "Writes queries to answer business questions and presents the results clearly.", skills: ["SQL", "Excel", "Charts"] },
    { title: "Business intelligence developer", does: "Builds dashboards and reports that help organisations see how they are doing.", skills: ["SQL", "Dashboards", "Data modelling"] },
    { title: "Data architect", does: "Designs how an organisation's data is structured, stored and protected.", skills: ["Data modelling", "Security", "Cloud"] },
  ],
  careerNote:
    "SQL is one of the most lasting skills in technology. It has been used for decades and appears in developer, analyst and engineering roles alike. Pay and demand vary by country and role, so check current local figures.",
  projects: [
    { level: "Beginner", title: "Contact book", text: "Store names and numbers in a small database file, then add, search and delete them.", skills: ["SQLite", "SQL basics"] },
    { level: "Beginner", title: "Student grades tracker", text: "Keep students, subjects and marks in linked tables and ask questions like 'who passed maths?'.", skills: ["Tables", "Joins"] },
    { level: "Beginner", title: "SQL practice", text: "Work through a sample dataset and write ten different queries answering real questions.", skills: ["SELECT", "Filtering", "Sorting"] },
    { level: "Intermediate", title: "Shop inventory with alerts", text: "Track products and sales, and list everything below a minimum stock level.", skills: ["PostgreSQL", "Queries", "Design"] },
    { level: "Intermediate", title: "Booking system without double-booking", text: "Make sure two people can never reserve the same slot, even at the same instant.", skills: ["Transactions", "Constraints"] },
    { level: "Intermediate", title: "Public data dashboard", text: "Load an open dataset into a database and build a small page of charts from it.", skills: ["SQL", "Charts", "Backend"] },
    { level: "Advanced", title: "A ledger with an audit trail", text: "Record transfers between accounts so balances are always correct, and keep a history of every change.", skills: ["Transactions", "Integrity", "Security"] },
    { level: "Advanced", title: "Many schools, one system", text: "Design a database where each school sees only its own data, using row-level security.", skills: ["PostgreSQL", "Security", "Design"] },
    { level: "Advanced", title: "Offline-first with sync", text: "Let an app work with no internet on a local database and merge the changes when it reconnects.", skills: ["SQLite", "Sync", "Mobile"] },
  ],
  stories: [
    { title: "Quiet infrastructure", text: "Every mobile money payment, bank transfer and clinic record you rely on is a database row being changed correctly. When a transfer arrives with no errors, a database transaction did its job." },
    { title: "SQLite, the database in your pocket", text: "SQLite is a small, free database built into Android and iOS and used inside countless apps. You can create your first database today with no server and no cost." },
    { title: "This platform", text: "TECH BY AFRICA's own plan stores profiles and messages in PostgreSQL, through Supabase. Learning databases is learning how a platform like this one works from the inside." },
  ],
  closing: {
    title: "Protect the data you hold",
    text: "Real people's data is a responsibility. Never store passwords as plain text, collect only what you need, keep backups, and learn your country's data protection rules before you handle other people's information.",
  },
  resources: [
    { name: "SQLBolt", url: "https://sqlbolt.com", note: "Short interactive lessons that teach SQL by doing." },
    { name: "PostgreSQL documentation", url: "https://www.postgresql.org/docs", note: "The official manual for one of the most respected open source databases." },
    { name: "SQLite", url: "https://www.sqlite.org", note: "A tiny database you can use immediately, with no server." },
    { name: "Supabase docs", url: "https://supabase.com/docs", note: "Guides to PostgreSQL in the cloud, with a free starter plan." },
    { name: "PostgreSQL Tutorial", url: "https://www.postgresqltutorial.com", note: "Step-by-step lessons from the basics to advanced queries." },
  ],
};
