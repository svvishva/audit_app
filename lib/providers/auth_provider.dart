import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:flutter/material.dart';
import '../models/user_model.dart';
import '../services/auth_service.dart';

class AuthProvider with ChangeNotifier {
  final AuthService _authService = AuthService();
  User? _user;
  bool _isLoading = false;

  User? get user => _user;
  bool get isLoading => _isLoading;
  bool get isAuthenticated => _user != null;

  Future<void> tryAutoLogin() async {
    final prefs = await SharedPreferences.getInstance();
    if (!prefs.containsKey('token')) return;

    // Check if we have user data locally
    if (prefs.containsKey('userData')) {
        try {
            final userData = jsonDecode(prefs.getString('userData')!);
            _user = User.fromJson(userData);
            notifyListeners();
            // Optional: Background refresh of profile
            // _refreshProfile();
            return;
        } catch (e) {
            // If parsing fails, fall through to fetch from backend
            print('Error parsing local user data: $e');
        }
    }

    // Fallback: Fetch from backend using token
    try {
        final user = await _authService.getUserProfile();
        if (user != null) {
            _user = user;
            // Save updated user data
            await prefs.setString('userData', jsonEncode(_user!.toJson()));
            notifyListeners();
        } else {
            // Token invalid or expired
            await logout();
        }
    } catch (e) {
        print('Auto-login failed: $e');
        await logout();
    }
  }

  Future<void> login(String email, String password) async {
    _isLoading = true;
    notifyListeners();

    try {
      _user = await _authService.login(email, password);
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString('userData', jsonEncode(_user!.toJson()));
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> register(String fullName, String companyName, String email, String password) async {
    _isLoading = true;
    notifyListeners();

    try {
      _user = await _authService.register(fullName, companyName, email, password);
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString('userData', jsonEncode(_user!.toJson()));
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> logout() async {
    await _authService.logout();
    _user = null;
    notifyListeners();
  }

  Future<void> sendOtp(String email) async {
    _isLoading = true;
    notifyListeners();
    try {
      await _authService.sendOtp(email);
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> changePassword(String email, String otp, String newPassword) async {
    _isLoading = true;
    notifyListeners();
    try {
      await _authService.changePassword(email, otp, newPassword);
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> forgotPassword(String email) async {
    _isLoading = true;
    notifyListeners();
    try {
      await _authService.forgotPassword(email);
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> resetPassword(String email, String otp, String newPassword) async {
    _isLoading = true;
    notifyListeners();
    try {
      await _authService.resetPassword(email, otp, newPassword);
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<bool> verifyOtp(String email, String otp) async {
    return await _authService.verifyOtp(email, otp);
  }
}
