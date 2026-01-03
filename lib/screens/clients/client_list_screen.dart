import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../providers/client_provider.dart';
import '../../models/client_model.dart';
import 'add_client_screen.dart';
import '../../core/constants.dart';
import '../../widgets/custom_card.dart';
import '../../widgets/skeleton_loader.dart';

class ClientListScreen extends StatefulWidget {
  final String? initialQuery;
  final String? filterStatus; // 'PENDING', 'OVERDUE', 'SUBMITTED'

  const ClientListScreen({super.key, this.initialQuery, this.filterStatus});

  @override
  State<ClientListScreen> createState() => _ClientListScreenState();
}

class _ClientListScreenState extends State<ClientListScreen> {
  final TextEditingController _searchController = TextEditingController();
  String _searchQuery = '';

  @override
  void initState() {
    super.initState();
    if (widget.initialQuery != null) {
      _searchController.text = widget.initialQuery!;
      _searchQuery = widget.initialQuery!;
    }

    WidgetsBinding.instance.addPostFrameCallback((_) {
      Provider.of<ClientProvider>(context, listen: false).fetchClients();
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(widget.filterStatus != null
            ? '${widget.filterStatus?[0]}${widget.filterStatus?.substring(1).toLowerCase()} Clients'
            : 'All Clients'),
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () {
          Navigator.push(
            context,
            MaterialPageRoute(builder: (_) => const AddClientScreen()),
          );
        },
        icon: const Icon(Icons.add),
        label: const Text('Add Client'),
        backgroundColor: AppColors.primary,
        foregroundColor: Colors.white,
      ),
      body: Column(
        children: [
          // Search Bar
          Padding(
            padding: const EdgeInsets.all(16.0),
            child: Container(
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(16),
                boxShadow: [
                  BoxShadow(
                    color: Colors.black.withOpacity(0.05),
                    blurRadius: 10,
                    offset: const Offset(0, 4),
                  ),
                ],
              ),
              child: TextField(
                controller: _searchController,
                style: const TextStyle(color: AppColors.textPrimary),
                decoration: const InputDecoration(
                  hintText: 'Search clients...',
                  prefixIcon: Icon(Icons.search, color: AppColors.textSecondary),
                  border: InputBorder.none,
                  enabledBorder: InputBorder.none,
                  focusedBorder: InputBorder.none,
                  contentPadding:
                      EdgeInsets.symmetric(horizontal: 20, vertical: 16),
                ),
                onChanged: (value) {
                  setState(() {
                    _searchQuery = value.toLowerCase();
                  });
                },
              ),
            ),
          ),
          
          Expanded(
            child: Consumer<ClientProvider>(
              builder: (context, provider, child) {
                if (provider.isLoading && provider.clients.isEmpty) {
                  return ListView.separated(
                    padding: const EdgeInsets.all(16),
                    itemCount: 6,
                    separatorBuilder: (_, __) => const SizedBox(height: 12),
                    itemBuilder: (_, __) => const SkeletonLoader(height: 100, borderRadius: 16),
                  );
                }

                final allClients = provider.clients;
                final filteredClients = allClients.where((client) {
                  final matchesQuery = client.name.toLowerCase().contains(_searchQuery) ||
                      client.companyName.toLowerCase().contains(_searchQuery);

                  if (widget.filterStatus != null) {
                    if (widget.filterStatus == 'PENDING') {
                      final status = client.currentCycleStatus;
                      return matchesQuery && (status == 'PENDING' || status == null);
                    }
                    return matchesQuery &&
                        client.currentCycleStatus == widget.filterStatus;
                  }

                  return matchesQuery;
                }).toList();

                if (filteredClients.isEmpty) {
                  return _buildEmptyState();
                }

                return RefreshIndicator(
                  onRefresh: provider.fetchClients,
                  child: ListView.separated(
                    padding: const EdgeInsets.all(16),
                    itemCount: filteredClients.length,
                    separatorBuilder: (_, __) => const SizedBox(height: 12),
                    itemBuilder: (context, index) {
                      final client = filteredClients[index];
                      return TweenAnimationBuilder<double>(
                        tween: Tween(begin: 0.0, end: 1.0),
                        duration: Duration(milliseconds: 300 + (index * 50)),
                        curve: Curves.easeOutQuart,
                        builder: (context, value, child) {
                          return Opacity(
                            opacity: value,
                            child: Transform.translate(
                              offset: Offset(0, 20 * (1 - value)),
                              child: child,
                            ),
                          );
                        },
                        child: _ClientCard(client: client),
                      );
                    },
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildEmptyState() {
    return Center(
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(Icons.person_off_outlined, size: 80, color: Colors.grey.shade400),
          const SizedBox(height: 16),
          Text(
            'No clients found',
            style: TextStyle(
              fontSize: 18,
              fontWeight: FontWeight.bold,
              color: Colors.grey.shade600,
            ),
          ),
          const SizedBox(height: 8),
          Text(
            widget.filterStatus != null 
              ? 'Try changing the filter or search query'
              : 'Add your first client to get started',
            style: TextStyle(color: Colors.grey.shade500),
          ),
        ],
      ),
    );
  }
}

class _ClientCard extends StatefulWidget {
  final Client client;

  const _ClientCard({required this.client});

  @override
  State<_ClientCard> createState() => _ClientCardState();
}

class _ClientCardState extends State<_ClientCard> {
  bool _isReminded = false;

  @override
  Widget build(BuildContext context) {
    final status = widget.client.currentCycleStatus;
    Color statusColor;
    String statusText;
    IconData statusIcon;

    if (status == 'SUBMITTED' || status == 'ACCEPTED') {
      statusColor = AppColors.success;
      statusText = 'Submitted';
      statusIcon = Icons.check_circle_outline;
    } else if (status == 'OVERDUE') {
      statusColor = AppColors.error;
      statusText = 'Overdue';
      statusIcon = Icons.error_outline;
    } else {
      statusColor = Colors.orange;
      statusText = 'Pending';
      statusIcon = Icons.access_time;
    }

    return CustomCard(
      onTap: () {
        Navigator.push(
          context,
          MaterialPageRoute(
            builder: (_) => AddClientScreen(client: widget.client),
          ),
        );
      },
      child: Row(
        children: [
          CircleAvatar(
            backgroundColor: AppColors.primaryLight.withOpacity(0.1),
            radius: 28,
            child: Text(
              widget.client.name.isNotEmpty ? widget.client.name[0].toUpperCase() : '?',
              style: const TextStyle(
                fontSize: 24,
                fontWeight: FontWeight.bold,
                color: AppColors.primary,
              ),
            ),
          ),
          const SizedBox(width: 16),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  widget.client.companyName,
                  style: const TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.bold,
                    color: AppColors.textPrimary,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  widget.client.name,
                  style: const TextStyle(
                    fontSize: 14,
                    color: AppColors.textSecondary,
                  ),
                ),
                const SizedBox(height: 8),
                Row(
                  children: [
                    Icon(Icons.calendar_today,
                        size: 14, color: Colors.grey.shade500),
                    const SizedBox(width: 4),
                    Text(
                      'Due: ${widget.client.dueDay}th',
                      style: TextStyle(fontSize: 13, color: Colors.grey.shade500),
                    ),
                  ],
                ),
              ],
            ),
          ),
          Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                decoration: BoxDecoration(
                  color: statusColor.withOpacity(0.1),
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(color: statusColor.withOpacity(0.2)),
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Icon(statusIcon, size: 14, color: statusColor),
                    const SizedBox(width: 4),
                    Text(
                      statusText,
                      style: TextStyle(
                        color: statusColor,
                        fontSize: 12,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 12),
              // Remind Button
              SizedBox(
                height: 32,
                child: ElevatedButton(
                  onPressed: _isReminded
                      ? null
                      : () {
                          setState(() {
                            _isReminded = true;
                          });
                        },
                  style: ElevatedButton.styleFrom(
                    backgroundColor: _isReminded ? Colors.grey.shade300 : AppColors.primary,
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(horizontal: 16),
                    elevation: 0,
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(16),
                    ),
                  ),
                  child: Text(
                    _isReminded ? 'Reminder Sent' : 'Remind',
                    style: TextStyle(
                      fontSize: 12,
                      color: _isReminded ? Colors.grey.shade600 : Colors.white,
                    ),
                  ),
                ),
              ),
              const SizedBox(height: 8),
              // Download Bill Button
              SizedBox(
                height: 32,
                child: OutlinedButton(
                  onPressed: () {
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(
                        content: Text('Bill Downloaded'),
                        duration: Duration(seconds: 2),
                        backgroundColor: AppColors.success,
                      ),
                    );
                  },
                  style: OutlinedButton.styleFrom(
                    foregroundColor: AppColors.primary,
                    side: const BorderSide(color: AppColors.primary, width: 1),
                    padding: const EdgeInsets.symmetric(horizontal: 12),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(16),
                    ),
                  ),
                  child: const Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Icon(Icons.download_rounded, size: 14),
                      SizedBox(width: 4),
                      Text(
                        'Bill',
                        style: TextStyle(fontSize: 12),
                      ),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
