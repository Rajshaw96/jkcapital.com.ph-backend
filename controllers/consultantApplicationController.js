const ConsultantApplication = require("../models/ConsultantApplication");
const ExcelJS = require("exceljs");


// CREATE APPLICATION
exports.createApplication = async(req,res)=>{

  try{

    const experience = JSON.parse(req.body.experience);
    const education = JSON.parse(req.body.education);

    const data = await ConsultantApplication.create({

      firstName:req.body.firstName,
      lastName:req.body.lastName,
      age:req.body.age,
      gender:req.body.gender,
      experience,
      education,
      resume:req.file?.filename

    });

    res.status(201).json({
      success:true,
      message:"Application submitted",
      data
    });

  }catch(error){
    res.status(500).json({message:error.message});
  }

};



// GET APPLICATIONS
exports.getApplications = async(req,res)=>{

  try{

    const page = parseInt(req.query.page)||1;
    const limit = parseInt(req.query.limit)||10;

    const search = req.query.search || "";
    const sortBy = req.query.sortBy || "createdAt";
    const order = req.query.order==="asc"?1:-1;

    const query={};

    if(search){
      query.$or=[
        {firstName:{ $regex:search,$options:"i"}},
        {lastName:{ $regex:search,$options:"i"}}
      ];
    }

    const total = await ConsultantApplication.countDocuments(query);

    const data = await ConsultantApplication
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
exports.getApplication = async(req,res)=>{

  try{

    const data = await ConsultantApplication.findById(req.params.id);

    res.json({
      success:true,
      data
    });

  }catch(error){
    res.status(500).json({message:error.message});
  }

};



// UPDATE
exports.updateApplication = async(req,res)=>{

  try{

    const data = await ConsultantApplication.findByIdAndUpdate(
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



// DELETE
exports.deleteApplication = async(req,res)=>{

  try{

    await ConsultantApplication.findByIdAndDelete(req.params.id);

    res.json({
      success:true,
      message:"Application deleted"
    });

  }catch(error){
    res.status(500).json({message:error.message});
  }

};



// DASHBOARD STATS
exports.getStats = async(req,res)=>{

  try{

    const total = await ConsultantApplication.countDocuments();

    const stats = await ConsultantApplication.aggregate([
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
exports.exportApplications = async(req,res)=>{

  const apps = await ConsultantApplication.find();

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Applications");

  sheet.columns=[
    {header:"First Name",key:"firstName",width:20},
    {header:"Last Name",key:"lastName",width:20},
    {header:"Age",key:"age",width:10},
    {header:"Gender",key:"gender",width:15},
    {header:"Status",key:"status",width:20},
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
    "attachment; filename=applications.xlsx"
  );

  await workbook.xlsx.write(res);
  res.end();
};