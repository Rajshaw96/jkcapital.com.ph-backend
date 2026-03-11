require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const compression = require("compression");
const morgan = require("morgan");

const connectDB = require("./config/dbConfig");

const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const loanApplicationRoutes = require("./routes/loanApplicationRoutes");
const inquiryRoutes = require("./routes/inquiryRoutes");
const referralRoutes = require("./routes/referralRoutes");
const affiliateSignupRoutes = require("./routes/affiliateSignupRoutes");
const affiliateReferralRoutes = require("./routes/affiliateReferralRoutes");
const consultantApplicationRoutes = require("./routes/consultantApplicationRoutes");
const mainLoanApplicationRoutes = require("./routes/mainLoanApplicationRoutes");
const consultationRoutes = require("./routes/consultationRoutes");
// const blogRoutes = require("./routes/blogRoutes");

connectDB();

const app = express();

app.use(express.json());
app.use(cors());
app.use(helmet());
app.use(compression());
app.use(morgan("dev"));

const limiter = rateLimit({
  windowMs:15*60*1000,
  max:100
});

app.use(limiter);

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/loan-applications", loanApplicationRoutes);
app.use("/api/inquiries", inquiryRoutes);
app.use("/api/referrals", referralRoutes);
app.use("/api/affiliates-signup", affiliateSignupRoutes);
app.use("/api/affiliate-referrals", affiliateReferralRoutes);
app.use("/api/consultant-applications", consultantApplicationRoutes);
app.use("/api/main-loan-applications", mainLoanApplicationRoutes);
app.use("/api/consultations",consultationRoutes);
// app.use("/api/blogs",blogRoutes);

app.get("/",(req,res)=>{
  res.send("API Running");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT,()=>{
  console.log(`Server running on port ${PORT}`);
});