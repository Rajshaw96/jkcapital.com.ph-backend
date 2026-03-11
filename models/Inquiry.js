const mongoose = require("mongoose");

const inquirySchema = new mongoose.Schema({

  firstName:{
    type:String,
    required:true
  },

  lastName:{
    type:String,
    required:true
  },

  email:{
    type:String,
    required:true
  },

  phone:{
    type:String,
    required:true
  },

  address:{
    type:String
  },

  loanType:{
    type:String,
    required:true
  },

  message:{
    type:String,
    required:true
  },

  businessName:{
    type:String
  },

  status:{
    type:String,
    enum:["New","Contacted","Qualified","Closed","Rejected"],
    default:"New"
  },

  source:{
    type:String,
    default:"Contact Page"
  }

},{
  timestamps:true,
  versionKey:false
});

module.exports = mongoose.model("Inquiry",inquirySchema);