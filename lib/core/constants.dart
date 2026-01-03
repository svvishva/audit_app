import 'dart:io';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';

class AppConstants {
  static const String appName = 'Audit App';
  
  // TODO: Replace with your actual Render URL after deployment
  static const String prodBaseUrl = 'https://audit-app-backend.onrender.com/api'; 
  
  static String get baseUrl {
    if (kReleaseMode) return prodBaseUrl;
    if (kIsWeb) return 'http://localhost:3000/api';
    if (Platform.isAndroid) return 'http://10.0.2.2:3000/api';
    return 'http://localhost:3000/api';
  }

  static String get host {
    if (kReleaseMode) return 'https://audit-app-backend.onrender.com';
    if (kIsWeb) return 'http://localhost:3000';
    if (Platform.isAndroid) return 'http://10.0.2.2:3000';
    return 'http://localhost:3000';
  }
}

class AppColors {
  static const Color primary = Color(0xFF1A237E); // Deep Royal Blue
  static const Color primaryLight = Color(0xFF534BAE);
  static const Color primaryDark = Color(0xFF000051);
  static const Color accent = Color(0xFF448AFF); // Bright Blue Accent
  static const Color background = Color(0xFFF6F7FB); // Soft neutral background
  static const Color surface = Colors.white;
  static const Color textPrimary = Color(0xFF1A1A1A);
  static const Color textSecondary = Color(0xFF757575);
  static const Color error = Color(0xFFD32F2F);
  static const Color success = Color(0xFF388E3C);
}
