const AffiliateReferral = require("../models/AffiliateReferral");
const ExcelJS = require("exceljs");


// CREATE
exports.createReferral = async (req,res)=>{
  try{

    const data = await AffiliateReferral.create(req.body);

    res.status(201).json({
      success:true,
      message:"Referral submitted successfully",
      data
    });

  }catch(error){
    res.status(500).json({message:error.message});
  }
};



// GET (Pagination + Search + Sorting)
exports.getReferrals = async (req,res)=>{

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
        {yourFirstName:{ $regex:search,$options:"i"}},
        {yourLastName:{ $regex:search,$options:"i"}},
        {yourEmail:{ $regex:search,$options:"i"}},
        {refFirstName:{ $regex:search,$options:"i"}},
        {businessName:{ $regex:search,$options:"i"}}
      ];
    }

    if(status){
      query.status = status;
    }

    const total = await AffiliateReferral.countDocuments(query);

    const data = await AffiliateReferral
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



// GET SINGLE
exports.getReferral = async (req,res)=>{
  try{

    const data = await AffiliateReferral.findById(req.params.id);

    res.json({
      success:true,
      data
    });

  }catch(error){
    res.status(500).json({message:error.message});
  }
};



// UPDATE
exports.updateReferral = async (req,res)=>{
  try{

    const data = await AffiliateReferral.findByIdAndUpdate(
      req.params.id,
      req.body,
      {new:true}
    );

    res.json({
      success:true,
      message:"Referral updated",
      data
    });

  }catch(error){
    res.status(500).json({message:error.message});
  }
};



// DELETE
exports.deleteReferral = async (req,res)=>{
  try{

    await AffiliateReferral.findByIdAndDelete(req.params.id);

    res.json({
      success:true,
      message:"Referral deleted"
    });

  }catch(error){
    res.status(500).json({message:error.message});
  }
};



// DASHBOARD STATS
exports.getReferralStats = async (req,res)=>{

  try{

    const total = await AffiliateReferral.countDocuments();

    const stats = await AffiliateReferral.aggregate([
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
exports.exportReferrals = async (req,res)=>{

  const referrals = await AffiliateReferral.find();

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Affiliate Referrals");

  sheet.columns = [
    {header:"Your First Name",key:"yourFirstName",width:20},
    {header:"Your Last Name",key:"yourLastName",width:20},
    {header:"Your Email",key:"yourEmail",width:30},
    {header:"Your Phone",key:"yourPhone",width:20},

    {header:"Referral First Name",key:"refFirstName",width:20},
    {header:"Referral Last Name",key:"refLastName",width:20},
    {header:"Referral Email",key:"refEmail",width:30},
    {header:"Referral Phone",key:"refPhone",width:20},

    {header:"Business Name",key:"businessName",width:25},
    {header:"Business Type",key:"businessType",width:25},

    {header:"Status",key:"status",width:20},
    {header:"Source",key:"source",width:20},
    {header:"Created",key:"createdAt",width:25}
  ];

  referrals.forEach(row=>{
    sheet.addRow(row);
  });

  res.setHeader(
    "Content-Type",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  );

  res.setHeader(
    "Content-Disposition",
    "attachment; filename=affiliate-referrals.xlsx"
  );

  await workbook.xlsx.write(res);
  res.end();
};