export const typeDefs = `#graphql
  enum UserRole {
    CLIENT
    ADMIN
  }

  enum DepositStatus {
    PENDING
    APPROVED
    REJECTED
  }

  enum WithdrawalStatus {
    PENDING
    PAID
    REJECTED
  }

  enum WithdrawalMethod {
    MONCASH
    NATCASH
  }

  enum SubscriptionStatus {
    ACTIVE
    COMPLETED
    WITHDRAWN
  }

  enum CreditStatus {
    PENDING
    APPROVED
    REPAID
    REJECTED
  }

  type Profile {
    id: ID!
    account_number: String!
    email: String!
    full_name: String!
    phone: String!
    role: UserRole!
    is_blocked: Boolean!
    blocked_reason: String
    created_at: String!
  }

  type SavingsPlan {
    id: Int!
    code: String!
    name: String!
    daily_deposit_htg: Float!
    duration_days: Int!
    payout_amount_htg: Float!
    annual_bonus_htg: Float!
    description_ht: String!
    is_active: Boolean!
  }

  type CreditPlan {
    id: Int!
    code: String!
    name: String!
    credit_amount_htg: Float!
    duration_days: Int!
    repayment_amount_htg: Float!
    description_ht: String!
    is_active: Boolean!
  }

  type SavingsSubscription {
    id: ID!
    client_id: ID!
    plan_id: Int!
    plan: SavingsPlan
    status: SubscriptionStatus!
    days_completed: Int!
    days_elapsed: Int!
    days_late: Int!
    total_deposited_htg: Float!
    started_at: String!
    maturity_date: String!
    completed_at: String
    can_withdraw: Boolean!
  }

  type NatcashDeposit {
    id: ID!
    client_id: ID!
    account_number: String!
    subscription_id: ID!
    amount_htg: Float!
    sender_natcash_phone: String!
    transaction_ref: String!
    proof_image_path: String!
    proof_signed_url: String
    status: DepositStatus!
    admin_note: String
    validated_at: String
    created_at: String!
    client: Profile
  }

  type WithdrawalRequest {
    id: ID!
    client_id: ID!
    subscription_id: ID!
    method: WithdrawalMethod!
    recipient_phone: String!
    amount_htg: Float!
    status: WithdrawalStatus!
    outgoing_tx_ref: String
    admin_note: String
    processed_at: String
    created_at: String!
    client: Profile
  }

  type ClientCredit {
    id: ID!
    client_id: ID!
    credit_plan_id: Int!
    credit_plan: CreditPlan
    credit_amount_htg: Float!
    repayment_amount_htg: Float!
    payout_method: WithdrawalMethod!
    recipient_phone: String!
    status: CreditStatus!
    due_date: String
    outgoing_tx_ref: String
    processed_at: String
    created_at: String!
    client: Profile
  }

  type Message {
    id: ID!
    client_id: ID!
    sender_id: ID!
    sender_role: UserRole!
    content: String!
    is_read: Boolean!
    created_at: String!
  }

  type Notification {
    id: ID!
    client_id: ID!
    title: String!
    body: String!
    is_read: Boolean!
    created_at: String!
  }

  type ClientDashboardData {
    profile: Profile!
    subscriptions: [SavingsSubscription!]!
    deposits: [NatcashDeposit!]!
    withdrawals: [WithdrawalRequest!]!
    credits: [ClientCredit!]!
    notifications: [Notification!]!
    messages: [Message!]!
    has_active_savings_plan: Boolean!
  }

  type AdminDashboardData {
    total_clients: Int!
    clients: [Profile!]!
    pending_deposits: [NatcashDeposit!]!
    all_deposits: [NatcashDeposit!]!
    pending_withdrawals: [WithdrawalRequest!]!
    all_withdrawals: [WithdrawalRequest!]!
    pending_credits: [ClientCredit!]!
    all_credits: [ClientCredit!]!
    matured_subscriptions: [SavingsSubscription!]!
    all_subscriptions: [SavingsSubscription!]!
    recent_messages: [Message!]!
  }

  type Query {
    savingsPlans: [SavingsPlan!]!
    creditPlans: [CreditPlan!]!
    myDashboard: ClientDashboardData!
    adminDashboard: AdminDashboardData!
    clientMessages(clientId: ID!): [Message!]!
  }

  type Mutation {
    subscribeToSavingsPlan(planId: Int!): SavingsSubscription!

    submitNatcashDeposit(
      subscriptionId: ID!
      amountHtg: Float!
      senderNatcashPhone: String!
      transactionRef: String!
      proofImagePath: String!
    ): NatcashDeposit!

    requestWithdrawal(
      subscriptionId: ID!
      method: WithdrawalMethod!
      recipientPhone: String!
    ): WithdrawalRequest!

    requestCredit(
      creditPlanId: Int!
      payoutMethod: WithdrawalMethod!
      recipientPhone: String!
    ): ClientCredit!

    sendMessage(clientId: ID!, content: String!): Message!

    deleteMessage(messageId: ID!): Boolean!

    markNotificationRead(notificationId: ID!): Notification!

    validateNatcashDeposit(
      depositId: ID!
      approve: Boolean!
      adminNote: String
    ): NatcashDeposit!

    processWithdrawal(
      withdrawalId: ID!
      approve: Boolean!
      outgoingTxRef: String
      adminNote: String
    ): WithdrawalRequest!

    processCreditRequest(
      creditId: ID!
      approve: Boolean!
      outgoingTxRef: String
    ): ClientCredit!

    sendClientNotification(
      clientId: ID!
      title: String!
      body: String!
    ): Notification!

    # Admin : Bloquer / Débloquer ou Supprimer un utilisateur
    toggleBlockUser(userId: ID!, block: Boolean!, reason: String): Profile!
    deleteUser(userId: ID!): Boolean!
  }
`;
