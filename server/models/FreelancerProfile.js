import mongoose from 'mongoose';

const freelancerProfileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  title: {
    type: String,
    required: [true, 'Professional title is required'],
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  hourlyRate: {
    type: Number,
    required: [true, 'Hourly rate is required'],
    min: [1, 'Hourly rate must be at least $1']
  },
  experience: {
    level: {
      type: String,
      enum: ['entry', 'intermediate', 'expert'],
      required: true
    },
    years: {
      type: Number,
      required: [true, 'Years of experience is required'],
      min: [0, 'Years of experience cannot be negative']
    }
  },
  specializations: [{
    type: String,
    trim: true
  }],
  languages: [{
    language: {
      type: String,
      required: true
    },
    proficiency: {
      type: String,
      enum: ['basic', 'conversational', 'fluent', 'native'],
      required: true
    }
  }],
  education: [{
    degree: {
      type: String,
      required: true
    },
    institution: {
      type: String,
      required: true
    },
    year: {
      type: Number,
      required: true
    },
    field: {
      type: String,
      required: true
    }
  }],
  certifications: [{
    name: {
      type: String,
      required: true
    },
    issuingOrganization: {
      type: String,
      required: true
    },
    issueDate: {
      type: Date,
      required: true
    },
    expiryDate: {
      type: Date
    },
    credentialUrl: {
      type: String
    }
  }],
  portfolio: [{
    title: {
      type: String,
      required: true
    },
    description: {
      type: String,
      required: true
    },
    imageUrl: {
      type: String
    },
    projectUrl: {
      type: String
    },
    technologies: [{
      type: String
    }],
    completedDate: {
      type: Date,
      required: true
    }
  }],
  availability: {
    status: {
      type: String,
      enum: ['available', 'busy', 'unavailable'],
      default: 'available'
    },
    hoursPerWeek: {
      type: Number,
      min: [1, 'Hours per week must be at least 1'],
      max: [168, 'Hours per week cannot exceed 168']
    }
  },
  reviews: [{
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },
    comment: {
      type: String,
      maxlength: [500, 'Review comment cannot exceed 500 characters']
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  stats: {
    totalEarnings: {
      type: Number,
      default: 0
    },
    totalProjects: {
      type: Number,
      default: 0
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    responseTime: {
      type: Number, // in hours
      default: 24
    },
    onTimeDelivery: {
      type: Number, // percentage
      default: 100,
      min: 0,
      max: 100
    }
  },
  socialLinks: {
    linkedin: String,
    github: String,
    website: String,
    twitter: String
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  verificationDocuments: [{
    type: {
      type: String,
      enum: ['identity', 'address', 'education', 'certification'],
      required: true
    },
    documentUrl: {
      type: String,
      required: true
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending'
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt field before saving
freelancerProfileSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Calculate average rating from reviews
freelancerProfileSchema.methods.calculateAverageRating = function() {
  if (this.reviews.length === 0) return 0;
  
  const totalRating = this.reviews.reduce((sum, review) => sum + review.rating, 0);
  this.stats.averageRating = totalRating / this.reviews.length;
  
  return this.stats.averageRating;
};

// Add indexes for better query performance
freelancerProfileSchema.index({ user: 1 });
freelancerProfileSchema.index({ 'specializations': 1 });
freelancerProfileSchema.index({ 'stats.averageRating': -1 });
freelancerProfileSchema.index({ 'hourlyRate': 1 });
freelancerProfileSchema.index({ 'availability.status': 1 });

export default mongoose.model('FreelancerProfile', freelancerProfileSchema);
