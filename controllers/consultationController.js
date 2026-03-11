const Consultation = require("../models/Consultation");
const ExcelJS = require("exceljs");


// CREATE CONSULTATION
exports.createConsultation = async(req,res)=>{

  try{

    const data = await Consultation.create(req.body);

    res.status(201).json({
      success:true,
      message:"Consultation booked successfully",
      data
    });

  }catch(error){
    res.status(500).json({message:error.message});
  }

};



// GET CONSULTATIONS
exports.getConsultations = async(req,res)=>{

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
        {name:{ $regex:search,$options:"i"}},
        {email:{ $regex:search,$options:"i"}},
        {mobile:{ $regex:search,$options:"i"}}
      ];
    }

    if(status){
      query.status = status;
    }

    const total = await Consultation.countDocuments(query);

    const data = await Consultation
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
exports.getConsultation = async(req,res)=>{

  try{

    const data = await Consultation.findById(req.params.id);

    res.json({
      success:true,
      data
    });

  }catch(error){
    res.status(500).json({message:error.message});
  }

};



// UPDATE
exports.updateConsultation = async(req,res)=>{

  try{

    const data = await Consultation.findByIdAndUpdate(
      req.params.id,
      req.body,
      {new:true}
    );

    res.json({
      success:true,
      message:"Consultation updated",
      data
    });

  }catch(error){
    res.status(500).json({message:error.message});
  }

};



// DELETE
exports.deleteConsultation = async(req,res)=>{

  try{

    await Consultation.findByIdAndDelete(req.params.id);

    res.json({
      success:true,
      message:"Consultation deleted"
    });

  }catch(error){
    res.status(500).json({message:error.message});
  }

};



// DASHBOARD STATS
exports.getStats = async(req,res)=>{

  try{

    const total = await Consultation.countDocuments();

    const stats = await Consultation.aggregate([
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
exports.exportConsultations = async(req,res)=>{

  const consultations = await Consultation.find();

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Consultations");

  sheet.columns = [
    {header:"Name",key:"name",width:25},
    {header:"Email",key:"email",width:30},
    {header:"Mobile",key:"mobile",width:20},
    {header:"Date",key:"date",width:15},
    {header:"Hour",key:"hour",width:10},
    {header:"Minute",key:"minute",width:10},
    {header:"Status",key:"status",width:20},
    {header:"Created",key:"createdAt",width:25}
  ];

  consultations.forEach(row=>{
    sheet.addRow(row);
  });

  res.setHeader(
    "Content-Type",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  );

  res.setHeader(
    "Content-Disposition",
    "attachment; filename=consultations.xlsx"
  );

  await workbook.xlsx.write(res);
  res.end();
};