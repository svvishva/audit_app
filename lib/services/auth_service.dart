import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';
import 'api_service.dart';
import '../models/user_model.dart';

class AuthService {
  Future<User?> login(String email, String password) async {
    final response = await ApiService.post('/auth/login', {
      'email': email,
      'password': password,
    });

    if (response.statusCode == 200) {
      final data = jsonDecode(response.body);
      final token = data['token'];
      final user = User.fromJson(data['user']);

      final prefs = await SharedPreferences.getInstance();
      await prefs.setString('token', token);
      
      return user;
    } else {
      throw Exception('Login failed: ${response.body}');
    }
  }

  Future<User?> register(String fullName, String companyName, String email, String password) async {
    final response = await ApiService.post('/auth/register', {
      'fullName': fullName,
      'companyName': companyName,
      'email': email,
      'password': password,
    });

    if (response.statusCode == 201) {
      final data = jsonDecode(response.body);
      final token = data['token'];
      final user = User.fromJson(data['user']);

      final prefs = await SharedPreferences.getInstance();
      await prefs.setString('token', token);
      
      return user;
    } else {
      throw Exception('Registration failed: ${response.body}');
    }
  }

  Future<void> sendOtp(String email) async {
    final response = await ApiService.post('/auth/send-otp', {
      'email': email,
    });

    if (response.statusCode != 200) {
      throw Exception('Failed to send OTP: ${response.body}');
    }
  }

  Future<void> changePassword(String email, String otp, String newPassword) async {
    final response = await ApiService.post('/auth/change-password', {
      'email': email,
      'otp': otp,
      'newPassword': newPassword,
    });

    if (response.statusCode != 200) {
      throw Exception('Failed to change password: ${response.body}');
    }
  }

  Future<void> forgotPassword(String email) async {
    final response = await ApiService.post('/auth/forgot-password', {
      'email': email,
    });

    if (response.statusCode != 200) {
      throw Exception('Failed to send reset OTP: ${response.body}');
    }
  }

  Future<void> resetPassword(String email, String otp, String newPassword) async {
    final response = await ApiService.post('/auth/reset-password', {
      'email': email,
      'otp': otp,
      'newPassword': newPassword,
    });

    if (response.statusCode != 200) {
      throw Exception('Failed to reset password: ${response.body}');
    }
  }

  Future<bool> verifyOtp(String email, String otp) async {
    final response = await ApiService.post('/auth/verify-otp', {
      'email': email,
      'otp': otp,
    });

    if (response.statusCode == 200) {
      final data = jsonDecode(response.body);
      return data['valid'] == true;
    }
    return false;
  }

  Future<User?> getUserProfile() async {
    final prefs = await SharedPreferences.getInstance();
    final token = prefs.getString('token');
    
    if (token == null) return null;

    final response = await ApiService.get('/auth/me');

    if (response.statusCode == 200) {
      final data = jsonDecode(response.body);
      return User.fromJson(data);
    } else {
      return null;
    }
  }

  Future<void> logout() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('token');
    await prefs.remove('userData');
  }
}
