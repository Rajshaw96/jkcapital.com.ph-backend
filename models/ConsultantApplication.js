const mongoose = require("mongoose");

const consultantApplicationSchema = new mongoose.Schema({

  firstName:{ type:String, required:true },

  lastName:{ type:String, required:true },

  age:{ type:Number, required:true },

  gender:{ type:String, required:true },

  experience:[
    {
      company:String,
      role:String,
      from:String,
      to:String
    }
  ],

  education:[
    {
      university:String,
      qualification:String,
      from:String,
      to:String
    }
  ],

  resume:{
    type:String
  },

  status:{
    type:String,
    enum:["New","Reviewed","Accepted","Rejected"],
    default:"New"
  },

  source:{
    type:String,
    default:"Consultant Application"
  }

},{
  timestamps:true,
  versionKey:false
});

module.exports = mongoose.model(
  "ConsultantApplication",
  consultantApplicationSchema
);