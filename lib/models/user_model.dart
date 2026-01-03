class User {
  final String id;
  final String email;
  final String fullName;
  final String companyName;
  final String? profileImage;

  User({
    required this.id,
    required this.email,
    required this.fullName,
    required this.companyName,
    this.profileImage,
  });

  factory User.fromJson(Map<String, dynamic> json) {
    return User(
      id: json['id'] as String,
      email: json['email'] as String,
      fullName: json['fullName'] as String,
      companyName: json['companyName'] as String,
      profileImage: json['profileImage'] as String?,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'email': email,
      'fullName': fullName,
      'companyName': companyName,
      'profileImage': profileImage,
    };
  }
}
