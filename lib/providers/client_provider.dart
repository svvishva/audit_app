import 'package:flutter/material.dart';
import '../models/client_model.dart';
import '../services/client_service.dart';

class ClientProvider with ChangeNotifier {
  final ClientService _clientService = ClientService();
  List<Client> _clients = [];
  bool _isLoading = false;

  List<Client> get clients => _clients;
  bool get isLoading => _isLoading;

  Future<void> fetchClients() async {
    _isLoading = true;
    notifyListeners();

    try {
      _clients = await _clientService.getClients();
    } catch (e) {
      print('Error fetching clients: $e');
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> addClient(Map<String, dynamic> clientData) async {
    await _clientService.createClient(clientData);
    await fetchClients(); // Refresh list
  }

  Future<void> updateClient(String id, Map<String, dynamic> clientData) async {
    await _clientService.updateClient(id, clientData);
    await fetchClients(); // Refresh list
  }

  Future<void> deleteClient(String id) async {
    await _clientService.deleteClient(id);
    await fetchClients(); // Refresh list
  }
}
