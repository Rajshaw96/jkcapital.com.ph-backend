const AffiliateSignup = require("../models/AffiliateSignup");
const ExcelJS = require("exceljs");
const bcrypt = require("bcryptjs");


// Generate 8 digit referral code
const generateReferralCode = () => {
  return Math.floor(10000000 + Math.random() * 90000000).toString();
};


// Generate username
const generateUsername = (firstName, lastName) => {
  const rand = Math.floor(Math.random() * 1000);
  return `${firstName}${lastName}${rand}`.toLowerCase();
};


// Generate password
const generatePassword = () => {
  return Math.random().toString(36).slice(-8);
};



// CREATE AFFILIATE SIGNUP
exports.createAffiliateSignup = async (req,res)=>{
  try{

    const { email, firstName, lastName } = req.body;

    // Prevent duplicate email
    const existing = await AffiliateSignup.findOne({ email });

    if(existing){
      return res.status(400).json({
        success:false,
        message:"Email already registered"
      });
    }

    const referralCode = generateReferralCode();

    const referralUrl =
      `https://jkcapital.com.ph/affiliate-signup?ref=${referralCode}`;

    const username = generateUsername(firstName,lastName);

    const rawPassword = generatePassword();

    const hashedPassword = await bcrypt.hash(rawPassword,10);

    const affiliate = await AffiliateSignup.create({
      ...req.body,
      referralCode,
      referralUrl,
      username,
      password:hashedPassword
    });

    res.status(201).json({
      success:true,
      message:"Affiliate signup successful",
      login:{
        username,
        password:rawPassword
      },
      referral:{
        referralCode,
        referralUrl
      },
      data:affiliate
    });

  }catch(error){
    res.status(500).json({message:error.message});
  }
};



// GET AFFILIATE SIGNUPS (Pagination + Search + Sorting)
exports.getAffiliateSignups = async (req,res)=>{

  try{

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const search = req.query.search || "";
    const sortBy = req.query.sortBy || "createdAt";
    const order = req.query.order === "asc" ? 1 : -1;

    const status = req.query.status;

    const query = {};

    if(search){
      query.$or = [
        {firstName:{ $regex:search,$options:"i"}},
        {lastName:{ $regex:search,$options:"i"}},
        {email:{ $regex:search,$options:"i"}},
        {city:{ $regex:search,$options:"i"}},
        {country:{ $regex:search,$options:"i"}}
      ];
    }

    if(status){
      query.status = status;
    }

    const total = await AffiliateSignup.countDocuments(query);

    const data = await AffiliateSignup
      .find(query)
      .sort({[sortBy]:order})
      .skip((page-1)*limit)
      .limit(limit);

    res.json({
      success:true,
      total,
      page,
      pages:Math.ceil(total/limit),
      data
    });

  }catch(error){
    res.status(500).json({message:error.message});
  }

};



// GET SINGLE AFFILIATE SIGNUP
exports.getAffiliateSignup = async (req,res)=>{
  try{

    const data = await AffiliateSignup.findById(req.params.id);

    res.json({
      success:true,
      data
    });

  }catch(error){
    res.status(500).json({message:error.message});
  }
};



// UPDATE AFFILIATE SIGNUP
exports.updateAffiliateSignup = async (req,res)=>{
  try{

    const data = await AffiliateSignup.findByIdAndUpdate(
      req.params.id,
      req.body,
      {new:true}
    );

    res.json({
      success:true,
      message:"Affiliate signup updated",
      data
    });

  }catch(error){
    res.status(500).json({message:error.message});
  }
};



// DELETE AFFILIATE SIGNUP
exports.deleteAffiliateSignup = async (req,res)=>{
  try{

    await AffiliateSignup.findByIdAndDelete(req.params.id);

    res.json({
      success:true,
      message:"Affiliate signup deleted"
    });

  }catch(error){
    res.status(500).json({message:error.message});
  }
};



// DASHBOARD STATS
exports.getAffiliateStats = async (req,res)=>{

  try{

    const total = await AffiliateSignup.countDocuments();

    const stats = await AffiliateSignup.aggregate([
      {
        $group:{
          _id:"$status",
          count:{ $sum:1 }
        }
      }
    ]);

    res.json({
      total,
      stats
    });

  }catch(error){
    res.status(500).json({message:error.message});
  }

};



// EXPORT EXCEL
exports.exportAffiliateSignups = async (req,res)=>{

  const affiliates = await AffiliateSignup.find();

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Affiliate Signups");

  sheet.columns = [
    {header:"First Name",key:"firstName",width:20},
    {header:"Last Name",key:"lastName",width:20},
    {header:"Email",key:"email",width:30},
    {header:"Username",key:"username",width:25},
    {header:"Referral Code",key:"referralCode",width:20},
    {header:"Referral URL",key:"referralUrl",width:40},
    {header:"City",key:"city",width:20},
    {header:"Region",key:"region",width:20},
    {header:"Country",key:"country",width:20},
    {header:"Commission Type",key:"commissionType",width:20},
    {header:"Status",key:"status",width:20},
    {header:"Created",key:"createdAt",width:25}
  ];

  affiliates.forEach(row=>{
    sheet.addRow(row);
  });

  res.setHeader(
    "Content-Type",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  );

  res.setHeader(
    "Content-Disposition",
    "attachment; filename=affiliate-signups.xlsx"
  );

  await workbook.xlsx.write(res);
  res.end();
};