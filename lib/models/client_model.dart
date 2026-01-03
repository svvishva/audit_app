class Client {
  final String id;
  final String name;
  final String companyName;
  final String email;
  final String whatsappNumber;
  final int dueDay;
  final String reminderFrequency;
  final String status;
  final String? currentCycleStatus; // Null, PENDING, OVERDUE, SUBMITTED

  Client({
    required this.id,
    required this.name,
    required this.companyName,
    required this.email,
    required this.whatsappNumber,
    required this.dueDay,
    required this.reminderFrequency,
    required this.status,
    this.currentCycleStatus,
  });

  factory Client.fromJson(Map<String, dynamic> json) {
    // Parse nested auditCycles from backend
    // backend sends: include: { auditCycles: [...] }
    String? cycleStatus;
    if (json['auditCycles'] != null && (json['auditCycles'] as List).isNotEmpty) {
      cycleStatus = json['auditCycles'][0]['status'];
    }

    return Client(
      id: json['id'] ?? '',
      name: json['name'] ?? '',
      companyName: json['companyName'] ?? '',
      email: json['email'] ?? '',
      whatsappNumber: json['whatsappNumber'] ?? '',
      dueDay: json['dueDay'] ?? 1,
      reminderFrequency: json['reminderFrequency'] ?? 'DAILY',
      status: json['status'] ?? 'ACTIVE',
      currentCycleStatus: cycleStatus,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'companyName': companyName,
      'email': email,
      'whatsappNumber': whatsappNumber,
      'dueDay': dueDay,
      'reminderFrequency': reminderFrequency,
      'status': status,
    };
  }
}
