const mongoose = require("mongoose");

const referralSchema = new mongoose.Schema({

  firstName:{
    type:String,
    required:true
  },

  lastName:{
    type:String,
    required:true
  },

  mobile:{
    type:String,
    required:true
  },

  email:{
    type:String,
    required:true
  },

  referralFirstName:{
    type:String,
    required:true
  },

  referralLastName:{
    type:String,
    required:true
  },

  referralPhone:{
    type:String,
    required:true
  },

  referralEmail:{
    type:String,
    required:true
  },

  referralBusinessName:{
    type:String,
    required:true
  },

  referralBusinessType:{
    type:String,
    required:true
  },

  status:{
    type:String,
    enum:["New","Contacted","Qualified","Closed","Rejected"],
    default:"New"
  },

  source:{
    type:String,
    default:"Referral Page"
  }

},{
  timestamps:true,
  versionKey:false
});

module.exports = mongoose.model("Referral",referralSchema);