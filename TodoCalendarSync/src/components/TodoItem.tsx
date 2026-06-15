import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Todo } from '../types';

type Props = {
  todo: Todo;
  onToggle: (id: string) => void;
  onPress: (todo: Todo) => void;
  onDelete: (id: string) => void;
};

export default function TodoItem({ todo, onToggle, onPress, onDelete }: Props) {
  return (
    <Pressable style={styles.row} onPress={() => onPress(todo)}>
      <Pressable style={styles.checkbox} onPress={() => onToggle(todo.id)}>
        <View style={[styles.checkboxInner, todo.completed && styles.checkboxChecked]} />
      </Pressable>
      <View style={styles.textContainer}>
        <Text style={[styles.title, todo.completed && styles.titleCompleted]}>
          {todo.title}
        </Text>
        {todo.dueDate ? (
          <Text style={styles.dueDate}>
            {new Date(todo.dueDate).toLocaleString([], {
              dateStyle: 'medium',
              timeStyle: 'short',
            })}
            {todo.calendarEventId ? '  • synced to calendar' : ''}
          </Text>
        ) : null}
      </View>
      <Pressable style={styles.deleteButton} onPress={() => onDelete(todo.id)}>
        <Text style={styles.deleteText}>Delete</Text>
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  checkboxInner: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  checkboxChecked: {
    backgroundColor: '#007AFF',
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    color: '#000',
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
    color: '#999',
  },
  dueDate: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  deleteButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  deleteText: {
    color: '#FF3B30',
    fontSize: 13,
  },
});
