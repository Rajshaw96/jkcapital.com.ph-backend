const Referral = require("../models/Referral");
const ExcelJS = require("exceljs");


// CREATE REFERRAL
exports.createReferral = async (req,res)=>{
  try{

    const referral = await Referral.create(req.body);

    res.status(201).json({
      success:true,
      message:"Referral submitted successfully",
      data:referral
    });

  }catch(error){
    res.status(500).json({message:error.message});
  }
};



// GET REFERRALS (Pagination + Search + Sorting)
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
        {firstName:{ $regex:search,$options:"i"}},
        {lastName:{ $regex:search,$options:"i"}},
        {email:{ $regex:search,$options:"i"}},
        {mobile:{ $regex:search,$options:"i"}},
        {referralBusinessName:{ $regex:search,$options:"i"}}
      ];
    }

    if(status){
      query.status = status;
    }

    const total = await Referral.countDocuments(query);

    const data = await Referral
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



// GET SINGLE REFERRAL
exports.getReferral = async (req,res)=>{
  try{

    const data = await Referral.findById(req.params.id);

    res.json({
      success:true,
      data
    });

  }catch(error){
    res.status(500).json({message:error.message});
  }
};



// UPDATE REFERRAL
exports.updateReferral = async (req,res)=>{
  try{

    const data = await Referral.findByIdAndUpdate(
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



// DELETE REFERRAL
exports.deleteReferral = async (req,res)=>{
  try{

    await Referral.findByIdAndDelete(req.params.id);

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

    const total = await Referral.countDocuments();

    const stats = await Referral.aggregate([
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

  const referrals = await Referral.find();

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Referrals");

  sheet.columns = [
    {header:"Referrer First Name",key:"firstName",width:20},
    {header:"Referrer Last Name",key:"lastName",width:20},
    {header:"Referrer Email",key:"email",width:30},
    {header:"Referrer Mobile",key:"mobile",width:20},

    {header:"Referral First Name",key:"referralFirstName",width:20},
    {header:"Referral Last Name",key:"referralLastName",width:20},
    {header:"Referral Phone",key:"referralPhone",width:20},
    {header:"Referral Email",key:"referralEmail",width:30},

    {header:"Business Name",key:"referralBusinessName",width:25},
    {header:"Business Type",key:"referralBusinessType",width:25},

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
    "attachment; filename=referrals.xlsx"
  );

  await workbook.xlsx.write(res);
  res.end();

};