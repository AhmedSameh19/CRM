#!/bin/bash

echo "🔍 Downloading CA certificates for Digital Ocean database connection..."

# Create certs directory if it doesn't exist
mkdir -p certs

# Download various CA certificates that might be needed

echo "📥 Downloading AWS RDS CA bundle (commonly used by Digital Ocean)..."
curl -o certs/aws-rds-ca-bundle.pem https://truststore.pki.rds.amazonaws.com/global/global-bundle.pem

echo "📥 Downloading DigiCert Global Root CA..."
curl -o certs/digicert-global-root-ca.crt https://cacerts.digicert.com/DigiCertGlobalRootCA.crt

echo "📥 Downloading Let's Encrypt Root CA..."
curl -o certs/lets-encrypt-root-ca.crt https://letsencrypt.org/certs/lets-encrypt-r3.pem

echo "📥 Downloading ISRG Root X1 CA..."
curl -o certs/isrg-root-x1-ca.crt https://letsencrypt.org/certs/isrg-root-x1.pem

echo "✅ CA certificates downloaded successfully!"
echo ""
echo "📁 Available certificates:"
ls -la certs/
echo ""
echo "🔧 Next steps:"
echo "1. Run: node test-connection-ssl.js"
echo "2. The script will test different SSL configurations"
echo "3. Use the working configuration in your database.js file" 