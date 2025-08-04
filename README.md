Myduka E-commerce app

#!/bin/bash

# Navigate into the existing root directory
cd myduka || { echo "Directory 'myduka' does not exist."; exit 1; }

# Create the app directory structure
mkdir -p app/auth/{login,register}
mkdir -p app/main/{about,cart,checkout,orders,products}
mkdir -p app/main/admin/{dashboard,products}
mkdir -p app/api/{auth,cart,orders,payments,products,users}

# Create the components directory structure
mkdir -p components/{ui,cart,products,auth}

# Create the lib directory structure
mkdir -p lib/{constants,utils,models}

# Create the public directory structure
mkdir -p public/images

# Create the styles directory
mkdir -p styles

# Create empty files
touch .env.local next.config.js package.json

echo "Folder structure created successfully in 'myduka'!"

