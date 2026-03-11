const LoanApplication = require("../models/LoanApplication");
const ExcelJS = require("exceljs");


// CREATE APPLICATION
exports.createLoanApplication = async (req,res)=>{
  try{

    const data = await LoanApplication.create(req.body);

    res.status(201).json({
      success:true,
      message:"Application submitted",
      data
    });

  }catch(error){
    res.status(500).json({message:error.message});
  }
};



// GET APPLICATIONS (Pagination + Search + Filter)
exports.getLoanApplications = async (req,res)=>{

  try{

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || "";
    const status = req.query.status;

    const query = {};

    if(search){
      query.$or = [
        {firstName:{ $regex:search,$options:"i"}},
        {lastName:{ $regex:search,$options:"i"}},
        {email:{ $regex:search,$options:"i"}},
        {mobileNumber:{ $regex:search,$options:"i"}}
      ];
    }

    if(status){
      query.leadStatus = status;
    }

    const total = await LoanApplication.countDocuments(query);

    const data = await LoanApplication
      .find(query)
      .sort({createdAt:-1})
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



// UPDATE LEAD STATUS
exports.updateLeadStatus = async (req,res)=>{

  try{

    const {leadStatus} = req.body;

    const data = await LoanApplication.findByIdAndUpdate(
      req.params.id,
      {leadStatus},
      {new:true}
    );

    res.json({
      success:true,
      message:"Lead status updated",
      data
    });

  }catch(error){
    res.status(500).json({message:error.message});
  }

};



// DASHBOARD STATS
exports.getDashboardStats = async (req,res)=>{

  try{

    const total = await LoanApplication.countDocuments();

    const stats = await LoanApplication.aggregate([
      {
        $group:{
          _id:"$leadStatus",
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
exports.exportLeads = async (req,res)=>{

  const leads = await LoanApplication.find();

  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("Leads");

  worksheet.columns = [
    {header:"First Name",key:"firstName",width:20},
    {header:"Last Name",key:"lastName",width:20},
    {header:"Email",key:"email",width:30},
    {header:"Mobile",key:"mobileNumber",width:20},
    {header:"Business",key:"businessName",width:25},
    {header:"Status",key:"leadStatus",width:20},
    {header:"Source",key:"appSource",width:20},
    {header:"Created",key:"createdAt",width:25}
  ];

  leads.forEach(lead=>{
    worksheet.addRow(lead);
  });

  res.setHeader(
    "Content-Type",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  );

  res.setHeader(
    "Content-Disposition",
    "attachment; filename=leads.xlsx"
  );

  await workbook.xlsx.write(res);
  res.end();
};