const Inquiry = require("../models/Inquiry");
const ExcelJS = require("exceljs");


// CREATE INQUIRY
exports.createInquiry = async (req,res)=>{
  try{

    const inquiry = await Inquiry.create(req.body);

    res.status(201).json({
      success:true,
      message:"Inquiry submitted successfully",
      data:inquiry
    });

  }catch(error){
    res.status(500).json({message:error.message});
  }
};



// GET INQUIRIES (Pagination + Search + Sorting)
exports.getInquiries = async (req,res)=>{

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
        {phone:{ $regex:search,$options:"i"}},
        {loanType:{ $regex:search,$options:"i"}}
      ];
    }

    if(status){
      query.status = status;
    }

    const total = await Inquiry.countDocuments(query);

    const data = await Inquiry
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



// GET SINGLE INQUIRY
exports.getInquiry = async (req,res)=>{

  try{

    const inquiry = await Inquiry.findById(req.params.id);

    res.json({
      success:true,
      data:inquiry
    });

  }catch(error){
    res.status(500).json({message:error.message});
  }

};



// UPDATE INQUIRY
exports.updateInquiry = async (req,res)=>{

  try{

    const inquiry = await Inquiry.findByIdAndUpdate(
      req.params.id,
      req.body,
      {new:true}
    );

    res.json({
      success:true,
      message:"Inquiry updated",
      data:inquiry
    });

  }catch(error){
    res.status(500).json({message:error.message});
  }

};



// DELETE INQUIRY
exports.deleteInquiry = async (req,res)=>{

  try{

    await Inquiry.findByIdAndDelete(req.params.id);

    res.json({
      success:true,
      message:"Inquiry deleted"
    });

  }catch(error){
    res.status(500).json({message:error.message});
  }

};



// DASHBOARD STATS
exports.getInquiryStats = async (req,res)=>{

  try{

    const total = await Inquiry.countDocuments();

    const stats = await Inquiry.aggregate([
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
exports.exportInquiries = async (req,res)=>{

  const inquiries = await Inquiry.find();

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Inquiries");

  sheet.columns = [
    {header:"First Name",key:"firstName",width:20},
    {header:"Last Name",key:"lastName",width:20},
    {header:"Email",key:"email",width:30},
    {header:"Phone",key:"phone",width:20},
    {header:"Loan Type",key:"loanType",width:20},
    {header:"Business",key:"businessName",width:25},
    {header:"Status",key:"status",width:20},
    {header:"Source",key:"source",width:20},
    {header:"Created",key:"createdAt",width:25}
  ];

  inquiries.forEach(row=>{
    sheet.addRow(row);
  });

  res.setHeader(
    "Content-Type",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  );

  res.setHeader(
    "Content-Disposition",
    "attachment; filename=inquiries.xlsx"
  );

  await workbook.xlsx.write(res);
  res.end();
};