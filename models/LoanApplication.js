const mongoose = require("mongoose");

const loanApplicationSchema = new mongoose.Schema({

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

  mobileNumber:{
    type:String,
    required:true
  },

  businessName:{
    type:String,
    required:true
  },

  businessAddress:{
    type:String,
    required:true
  },

  province:{
    type:String,
    required:true
  },

  addressLine1:{
    type:String,
    required:true
  },

  leadStatus:{
    type:String,
    enum:["New","Contacted","Qualified","Rejected","Closed"],
    default:"New"
  },

  appSource:{
    type:String,
    default:"Landing Page"
  }

},{
  timestamps:true,
  versionKey:false
});

module.exports = mongoose.model("JkLandingLoanApplication",loanApplicationSchema);