const MainLoanApplication = require("../models/MainLoanApplication");
const ExcelJS = require("exceljs");


// Generate sequential LOAN ID
const generateApplicationId = async () => {

  const lastApplication = await MainLoanApplication
    .findOne()
    .sort({ createdAt: -1 });

  let nextNumber = 1;

  if(lastApplication && lastApplication.applicationId){
    const lastNumber = parseInt(
      lastApplication.applicationId.replace("LOAN","")
    );

    nextNumber = lastNumber + 1;
  }

  return `LOAN${nextNumber.toString().padStart(6,"0")}`;
};



// CREATE APPLICATION
exports.createApplication = async (req,res)=>{

  try{

    const applicationId = await generateApplicationId();

    const data = await MainLoanApplication.create({
      ...req.body,
      applicationId
    });

    res.status(201).json({
      success:true,
      message:"Loan application submitted",
      applicationId,
      data
    });

  }catch(error){
    res.status(500).json({message:error.message});
  }

};



// GET APPLICATIONS
exports.getApplications = async (req,res)=>{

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
        {applicationId:{ $regex:search,$options:"i"}}
      ];
    }

    if(status){
      query.status = status;
    }

    const total = await MainLoanApplication.countDocuments(query);

    const data = await MainLoanApplication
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



// GET SINGLE APPLICATION
exports.getApplication = async (req,res)=>{

  try{

    const data = await MainLoanApplication.findById(req.params.id);

    res.json({
      success:true,
      data
    });

  }catch(error){
    res.status(500).json({message:error.message});
  }

};



// UPDATE APPLICATION
exports.updateApplication = async (req,res)=>{

  try{

    const data = await MainLoanApplication.findByIdAndUpdate(
      req.params.id,
      req.body,
      {new:true}
    );

    res.json({
      success:true,
      message:"Application updated",
      data
    });

  }catch(error){
    res.status(500).json({message:error.message});
  }

};



// DELETE APPLICATION
exports.deleteApplication = async (req,res)=>{

  try{

    await MainLoanApplication.findByIdAndDelete(req.params.id);

    res.json({
      success:true,
      message:"Application deleted"
    });

  }catch(error){
    res.status(500).json({message:error.message});
  }

};



// DASHBOARD STATS
exports.getStats = async (req,res)=>{

  try{

    const total = await MainLoanApplication.countDocuments();

    const stats = await MainLoanApplication.aggregate([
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
exports.exportApplications = async (req,res)=>{

  const apps = await MainLoanApplication.find();

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Loan Applications");

  sheet.columns = [
    {header:"Application ID",key:"applicationId",width:20},
    {header:"First Name",key:"firstName",width:20},
    {header:"Last Name",key:"lastName",width:20},
    {header:"Email",key:"email",width:30},
    {header:"Contact",key:"contactNumber",width:20},
    {header:"Loan Product",key:"loanProduct",width:20},
    {header:"Loan Amount",key:"loanAmount",width:20},
    {header:"Status",key:"status",width:15},
    {header:"Created",key:"createdAt",width:25}
  ];

  apps.forEach(row=>{
    sheet.addRow(row);
  });

  res.setHeader(
    "Content-Type",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  );

  res.setHeader(
    "Content-Disposition",
    "attachment; filename=loan-applications.xlsx"
  );

  await workbook.xlsx.write(res);
  res.end();
};