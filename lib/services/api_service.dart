import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';
import '../core/constants.dart';

class ApiService {
  static Future<Map<String, String>> getHeaders() async {
    final prefs = await SharedPreferences.getInstance();
    final token = prefs.getString('token');
    return {
      'Content-Type': 'application/json',
      if (token != null) 'Authorization': 'Bearer $token',
    };
  }

  static Future<bool> checkHealth() async {
    try {
      // Intentionally using a short timeout for health check
      final response = await http
          .get(Uri.parse('${AppConstants.host}/health'))
          .timeout(const Duration(seconds: 5));
      return response.statusCode == 200;
    } catch (e) {
      debugPrint('Health check failed: $e');
      return false;
    }
  }

  static Future<http.Response> post(String endpoint, Map<String, dynamic> body) async {
    final headers = await getHeaders();
    return http
        .post(
          Uri.parse('${AppConstants.baseUrl}$endpoint'),
          headers: headers,
          body: jsonEncode(body),
        )
        .timeout(const Duration(seconds: 30));
  }

  static Future<http.Response> get(String endpoint) async {
    final headers = await getHeaders();
    return http
        .get(
          Uri.parse('${AppConstants.baseUrl}$endpoint'),
          headers: headers,
        )
        .timeout(const Duration(seconds: 15));
  }

  static Future<http.StreamedResponse> uploadProfileImage(String filePath) async {
    final headers = await getHeaders();
    var request = http.MultipartRequest(
      'POST',
      Uri.parse('${AppConstants.baseUrl}/auth/update-profile-image'),
    );
    
    request.headers.addAll(headers);
    request.headers.remove('Content-Type'); // Remove JSON content type to let MultipartRequest set boundary
    request.files.add(await http.MultipartFile.fromPath('profileImage', filePath));
    
    return request.send();
  }
}
