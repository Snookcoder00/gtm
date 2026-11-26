import { gql } from "@apollo/client";

export const GET_MY_DASHBOARD = gql`
  query GetMyDashboard {
    savingsPlans {
      id
      code
      name
      daily_deposit_htg
      duration_days
      payout_amount_htg
      annual_bonus_htg
      description_ht
    }
    creditPlans {
      id
      code
      name
      credit_amount_htg
      duration_days
      repayment_amount_htg
      description_ht
    }
    myDashboard {
      profile {
        id
        account_number
        email
        full_name
        phone
        role
        is_blocked
        blocked_reason
        created_at
      }
      has_active_savings_plan
      subscriptions {
        id
        plan_id
        status
        days_completed
        days_elapsed
        days_late
        total_deposited_htg
        started_at
        maturity_date
        completed_at
        can_withdraw
        plan {
          id
          name
          daily_deposit_htg
          payout_amount_htg
          annual_bonus_htg
        }
      }
      deposits {
        id
        account_number
        subscription_id
        amount_htg
        sender_natcash_phone
        transaction_ref
        proof_image_path
        status
        admin_note
        validated_at
        created_at
      }
      withdrawals {
        id
        subscription_id
        method
        recipient_phone
        amount_htg
        status
        outgoing_tx_ref
        admin_note
        processed_at
        created_at
      }
      credits {
        id
        credit_plan_id
        credit_amount_htg
        repayment_amount_htg
        payout_method
        recipient_phone
        status
        due_date
        outgoing_tx_ref
        created_at
        credit_plan {
          id
          name
        }
      }
      notifications {
        id
        title
        body
        is_read
        created_at
      }
      messages {
        id
        client_id
        sender_id
        sender_role
        content
        is_read
        created_at
      }
    }
  }
`;

export const GET_ADMIN_DASHBOARD = gql`
  query GetAdminDashboard {
    adminDashboard {
      total_clients
      clients {
        id
        account_number
        email
        full_name
        phone
        role
        is_blocked
        blocked_reason
        created_at
      }
      pending_deposits {
        id
        client_id
        account_number
        subscription_id
        amount_htg
        sender_natcash_phone
        transaction_ref
        proof_image_path
        proof_signed_url
        status
        admin_note
        created_at
        client {
          id
          full_name
          account_number
          phone
        }
      }
      all_deposits {
        id
        account_number
        amount_htg
        sender_natcash_phone
        transaction_ref
        status
        created_at
        client {
          full_name
          account_number
        }
      }
      pending_withdrawals {
        id
        client_id
        subscription_id
        method
        recipient_phone
        amount_htg
        status
        created_at
        client {
          id
          full_name
          account_number
          phone
        }
      }
      all_withdrawals {
        id
        method
        recipient_phone
        amount_htg
        status
        outgoing_tx_ref
        created_at
        client {
          full_name
          account_number
        }
      }
      pending_credits {
        id
        client_id
        credit_amount_htg
        repayment_amount_htg
        payout_method
        recipient_phone
        status
        created_at
        credit_plan {
          name
        }
        client {
          id
          full_name
          account_number
        }
      }
      all_credits {
        id
        credit_amount_htg
        repayment_amount_htg
        payout_method
        recipient_phone
        status
        created_at
        credit_plan {
          name
        }
        client {
          full_name
          account_number
        }
      }
      matured_subscriptions {
        id
        client_id
        status
        days_completed
        days_elapsed
        days_late
        total_deposited_htg
        maturity_date
        can_withdraw
        plan {
          name
          payout_amount_htg
        }
      }
      all_subscriptions {
        id
        client_id
        status
        days_completed
        days_elapsed
        days_late
        total_deposited_htg
        plan {
          name
          daily_deposit_htg
        }
      }
      recent_messages {
        id
        client_id
        sender_id
        sender_role
        content
        created_at
      }
    }
  }
`;

export const GET_CLIENT_MESSAGES = gql`
  query GetClientMessages($clientId: ID!) {
    clientMessages(clientId: $clientId) {
      id
      client_id
      sender_id
      sender_role
      content
      is_read
      created_at
    }
  }
`;

export const SUBSCRIBE_TO_SAVINGS_PLAN = gql`
  mutation SubscribeToSavingsPlan($planId: Int!) {
    subscribeToSavingsPlan(planId: $planId) {
      id
      plan_id
      status
      days_completed
    }
  }
`;

export const SUBMIT_NATCASH_DEPOSIT = gql`
  mutation SubmitNatcashDeposit(
    $subscriptionId: ID!
    $amountHtg: Float!
    $senderNatcashPhone: String!
    $transactionRef: String!
    $proofImagePath: String!
  ) {
    submitNatcashDeposit(
      subscriptionId: $subscriptionId
      amountHtg: $amountHtg
      senderNatcashPhone: $senderNatcashPhone
      transactionRef: $transactionRef
      proofImagePath: $proofImagePath
    ) {
      id
      status
      created_at
    }
  }
`;

export const REQUEST_WITHDRAWAL = gql`
  mutation RequestWithdrawal(
    $subscriptionId: ID!
    $method: WithdrawalMethod!
    $recipientPhone: String!
  ) {
    requestWithdrawal(
      subscriptionId: $subscriptionId
      method: $method
      recipientPhone: $recipientPhone
    ) {
      id
      status
      amount_htg
    }
  }
`;

export const REQUEST_CREDIT = gql`
  mutation RequestCredit(
    $creditPlanId: Int!
    $payoutMethod: WithdrawalMethod!
    $recipientPhone: String!
  ) {
    requestCredit(
      creditPlanId: $creditPlanId
      payoutMethod: $payoutMethod
      recipientPhone: $recipientPhone
    ) {
      id
      status
      credit_amount_htg
      repayment_amount_htg
    }
  }
`;

export const SEND_MESSAGE = gql`
  mutation SendMessage($clientId: ID!, $content: String!) {
    sendMessage(clientId: $clientId, content: $content) {
      id
      content
      sender_role
      created_at
    }
  }
`;

export const DELETE_MESSAGE = gql`
  mutation DeleteMessage($messageId: ID!) {
    deleteMessage(messageId: $messageId)
  }
`;

export const MARK_NOTIFICATION_READ = gql`
  mutation MarkNotificationRead($notificationId: ID!) {
    markNotificationRead(notificationId: $notificationId) {
      id
      is_read
    }
  }
`;

export const VALIDATE_NATCASH_DEPOSIT = gql`
  mutation ValidateNatcashDeposit(
    $depositId: ID!
    $approve: Boolean!
    $adminNote: String
  ) {
    validateNatcashDeposit(
      depositId: $depositId
      approve: $approve
      adminNote: $adminNote
    ) {
      id
      status
    }
  }
`;

export const PROCESS_WITHDRAWAL = gql`
  mutation ProcessWithdrawal(
    $withdrawalId: ID!
    $approve: Boolean!
    $outgoingTxRef: String
    $adminNote: String
  ) {
    processWithdrawal(
      withdrawalId: $withdrawalId
      approve: $approve
      outgoingTxRef: $outgoingTxRef
      adminNote: $adminNote
    ) {
      id
      status
    }
  }
`;

export const PROCESS_CREDIT_REQUEST = gql`
  mutation ProcessCreditRequest(
    $creditId: ID!
    $approve: Boolean!
    $outgoingTxRef: String
  ) {
    processCreditRequest(
      creditId: $creditId
      approve: $approve
      outgoingTxRef: $outgoingTxRef
    ) {
      id
      status
    }
  }
`;

export const SEND_CLIENT_NOTIFICATION = gql`
  mutation SendClientNotification(
    $clientId: ID!
    $title: String!
    $body: String!
  ) {
    sendClientNotification(clientId: $clientId, title: $title, body: $body) {
      id
      title
    }
  }
`;

export const TOGGLE_BLOCK_USER = gql`
  mutation ToggleBlockUser($userId: ID!, $block: Boolean!, $reason: String) {
    toggleBlockUser(userId: $userId, block: $block, reason: $reason) {
      id
      is_blocked
      blocked_reason
    }
  }
`;

export const DELETE_USER = gql`
  mutation DeleteUser($userId: ID!) {
    deleteUser(userId: $userId)
  }
`;
