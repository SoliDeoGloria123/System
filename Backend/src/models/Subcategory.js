const mongoose = require('mongoose');
const Category = require('./Category');

const SubcategorySchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'El nombre de la subcategoría es requerido'],
        trim: true, 
        minlength: [2, 'El nombre de la subcategoría debe tener al menos 2 caracteres'],
        maxlength: [100, 'El nombre de la subcategoría no puede tener más de 100 caracteres']
    },
    description: {
        type: String,
        trim: true,
        maxlength: [500, 'La descripción no puede tener más de 500 caracteres']
    },
    slug: {
        type: String,
        lowercase: true,
        trim: true
    },
    category: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
        required: [true, 'La categoría  es requerida'],
        validate: {
            validator: async function(categoryId) {
                const Category = mongoose.model('Category');
                const category = await Category.findById(categoryId);
                return category && category.isActive;
            },
            message: 'La categoría debe existir y estar activa'

        }
    },
    isActive: {
        type: Boolean,
        default: true
    },
    icon: {
        type: String,
        trim: true
    },
    color: {
        type: String,
        trim: true,
        match: [/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})/, 'el color debe ser un color hexadecimal valido']
    },
    sortOrder: {
        type: Number,
        default: 0
    },
     createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        updatedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        }
        }, {
    timestamps: true
});

SubcategorySchema.pre('save', function(next) {
    if (this.isModified('name') || this.isNew) {
        this.slug = this.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    }
    next();
});
SubcategorySchema.pre('findOneAndUpdate', function(next) {
    const update = this.getUpdate();
    if (update.name) {
        update.slug = update.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    }
    next();
});

SubcategorySchema.pre('save', async function(next) {
    if (this.isModified('category')) {
       const Category = mongoose.model('Category');
        const category = await Category.findById(this.category);
        if (!category) {
            return next(new Error('La categoría especificada no existe'));
        }
        if (!category.isActive) {
            return next(new Error('La categoría debe estar activa'));
        }
    }
    next();
});
SubcategorySchema.virtual('productCount', {
    ref: 'Product',
    localField: '_id',
    foreignField: 'subcategory',
    count: true
});
SubcategorySchema.statics.findByCategory =  function(categoryId) {
    return this.find({ 
        category: categoryId,
        isActive: true
    })
    .populate('category', 'name slug')
    .sort ({ sortOrder: 1, name: 1 });
};

SubcategorySchema.statics.findActive = function(){
    return this.find({ isActive: true })
    .populate('category', 'name slug')
    .sort({sortOrder: 1, name: 1});
};

SubcategorySchema.methods.canBeDeleted = async function() {
    const Product = mongoose.model('Product');
    const productCount = await Product.countDocuments({ subcategory: this._id });
    return productCount === 0;
};

SubcategorySchema.methods.getFullPath =async function() {
    await this.populate('category', 'name');
    return `${this.category.name} > ${this.name}`;
};
SubcategorySchema.index({category: 1});
SubcategorySchema.index({isActive: 1});
SubcategorySchema.index({sortOrder: 1});
SubcategorySchema.index({slug: 1});
SubcategorySchema.index({createdBy: 1});

module.exports = mongoose.model('Subcategory', SubcategorySchema);