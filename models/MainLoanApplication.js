const mongoose = require("mongoose");

const mainLoanApplicationSchema = new mongoose.Schema({

  applicationId:{
    type:String,
    unique:true
  },

  firstName:{ type:String, required:true },
  lastName:{ type:String, required:true },
  email:{ type:String, required:true },
  contactNumber:{ type:String, required:true },

  businessName:String,
  businessAddress:String,
  province:String,
  residenceAddress:String,

  businessClassification:String,
  businessNature:String,
  productService:String,

  hasBankAccount:String,
  bankAccountAge:String,
  avgDailyBalance:String,

  loanProduct:String,
  loanPurpose:String,
  loanAmount:String,
  loanTerm:String,
  annualIncome:String,

  provideCollateral:String,
  collateralType:String,

  status:{
    type:String,
    enum:["New","Processing","Approved","Rejected"],
    default:"New"
  },

  source:{
    type:String,
    default:"Loan Application"
  }

},{
  timestamps:true,
  versionKey:false
});

module.exports = mongoose.model(
  "MainLoanApplication",
  mainLoanApplicationSchema
);