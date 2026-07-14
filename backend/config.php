<?php
define('DB_HOST', getenv('DB_HOST') ?: 'localhost');
define('DB_NAME', getenv('DB_NAME') ?: 'saasanalytics');
define('DB_USER', getenv('DB_USER') ?: 'your_db_user');
define('DB_PASS', getenv('DB_PASS') ?: 'your_db_password');
define('JWT_SECRET', getenv('JWT_SECRET') ?: 'change_this_jwt_secret_in_production');
define('JWT_TTL', 60 * 60 * 24 * 7); // 7 days
define('CORS_ORIGIN', getenv('CORS_ORIGIN') ?: 'http://localhost:5174');
define('SITE_NAME', 'Pulseboard');
define('TIMEZONE', 'Asia/Dhaka');

date_default_timezone_set(TIMEZONE);
