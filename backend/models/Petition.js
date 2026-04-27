const mongoose = require('mongoose');

const timelineEventSchema = new mongoose.Schema(
  {
    status: String,
    note: String,
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

const petitionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    attorneyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    attorneyEmail: {
      type: String,
      default: '',
    },
    title: {
      type: String,
      required: [true, 'Please provide a petition title'],
      trim: true,
    },
    type: {
      type: String,
      enum: ['H1B', 'L1', 'O1', 'Asylum', 'Work Permit', 'Family', 'Other'],
      default: 'H1B',
    },
    status: {
      type: String,
      enum: ['Draft', 'Submitted', 'Under Review', 'Approved', 'Rejected'],
      default: 'Draft',
    },
    progress: {
      type: Number,
      default: 0,
    },
    currentStep: {
      type: Number,
      default: 1,
    },
    stepCompleted: {
      type: Number,
      default: 0,
    },
    paymentStatus: {
      type: String,
      enum: ['Unpaid', 'Pending', 'Paid'],
      default: 'Unpaid',
    },
    formData: {
      // Step 1: Basic Info
      petitionReason: { type: String, enum: ['New', 'Extension', 'Amendment'] },
      
      // Step 2: Petitioner (Employer)
      petitionerInfo: {
        companyName: String,
        ein: String,
        address: String,
        contactPerson: String,
        phone: String,
        email: String,
      },

      // Step 3: Beneficiary (Employee)
      beneficiaryInfo: {
        firstName: String,
        lastName: String,
        gender: String,
        dob: String,
        countryOfBirth: String,
        citizenship: String,
        passportNumber: String,
        currentUSStatus: String,
      },

      // Step 4: Job Info
      jobInfo: {
        title: String,
        description: String,
        location: String,
        salary: Number,
        socCode: String,
        minEducation: String,
        fieldOfStudy: String,
        experienceRequired: String,
        isSupervisory: Boolean,
      },

      // Step 5: Visa Details
      visaDetails: {
        visaType: { type: String, default: 'H1B' },
        startDate: String,
        endDate: String,
        isFullTime: Boolean,
        lcaFiled: Boolean,
      },

      // Step 6: Export Compliance
      exportCompliance: {
        controlledTechnology: Boolean,
        licenseRequired: Boolean,
      },

      // Step 7: Attorney Info
      attorneyInvitation: {
        name: String,
        email: String,
        firm: String,
        invitedAt: Date,
      }
    },
    fieldComments: [
      {
        fieldPath: String, // e.g., 'petitionerInfo.companyName'
        threads: [
          {
            text: String,
            author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
            createdAt: { type: Date, default: Date.now }
          }
        ]
      }
    ],
    timeline: [timelineEventSchema],
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Urgent'],
      default: 'Medium',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Petition', petitionSchema);
