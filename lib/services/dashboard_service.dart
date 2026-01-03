import 'dart:convert';
import 'package:http/http.dart' as http;
import '../core/constants.dart';
import 'api_service.dart';

class DashboardService {
  Future<Map<String, dynamic>> getStats() async {
    try {
      final response = await ApiService.get('/dashboard/stats');

      if (response.statusCode == 200) {
        return jsonDecode(response.body);
      } else {
        throw Exception('Failed to load stats');
      }
    } catch (e) {
      throw Exception('Error fetching dashboard stats: $e');
    }
  }
}
