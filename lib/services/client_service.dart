import 'dart:convert';
import 'package:http/http.dart' as http;
import '../models/client_model.dart';
import '../core/constants.dart';
import 'api_service.dart';

class ClientService {
  Future<List<Client>> getClients() async {
    final response = await ApiService.get('/clients');

    if (response.statusCode == 200) {
      final List<dynamic> data = jsonDecode(response.body);
      return data.map((json) => Client.fromJson(json)).toList();
    } else {
      throw Exception('Failed to load clients: ${response.body}');
    }
  }

  Future<void> createClient(Map<String, dynamic> clientData) async {
    final response = await ApiService.post('/clients', clientData);

    if (response.statusCode != 201) {
      throw Exception('Failed to create client: ${response.body}');
    }
  }

  Future<void> updateClient(String id, Map<String, dynamic> clientData) async {
    // We use a custom patch method in ApiService or just http.patch here
    // ApiService currently only has get/post, let's stick to direct http for now or expand ApiService later.
    // Ideally update ApiService, but for speed let's use headers from ApiService.
    
    final headers = await ApiService.getHeaders();
    final response = await http.patch(
      Uri.parse('${AppConstants.baseUrl}/clients/$id'),
      headers: headers,
      body: jsonEncode(clientData),
    ).timeout(const Duration(seconds: 30));

    if (response.statusCode != 200) {
      throw Exception('Failed to update client: ${response.body}');
    }
  }

  Future<void> deleteClient(String id) async {
    final headers = await ApiService.getHeaders();
    final response = await http.delete(
      Uri.parse('${AppConstants.baseUrl}/clients/$id'),
      headers: headers,
    ).timeout(const Duration(seconds: 30));

    if (response.statusCode != 200) {
      throw Exception('Failed to delete client: ${response.body}');
    }
  }
}
